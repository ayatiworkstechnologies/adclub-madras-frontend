'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/admin/ui/Dialog';

/** The part of the Navigation API used here. Browsers without it skip the back-button check. */
interface NavigateEvent extends Event {
  navigationType: 'push' | 'replace' | 'reload' | 'traverse';
  destination: { key: string };
}
type NavigationApi = EventTarget & { traverseTo: (key: string) => unknown };

/**
 * Asks before unsaved changes are lost: links inside the site, the back button,
 * and closing or reloading the tab (where the browser shows its own question).
 * Render the returned element once.
 */
export function useUnsavedGuard(dirty: boolean) {
  const router = useRouter();
  const [leave, setLeave] = useState<{ go: () => void } | null>(null);

  useEffect(() => {
    if (!dirty) return;

    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();

    // Capture phase, so it runs before Next.js handles the link.
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin) return; // a real page load: onUnload asks
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      e.preventDefault();
      e.stopPropagation();
      setLeave({ go: () => router.push(url.pathname + url.search + url.hash) });
    };

    const navigation = (window as { navigation?: NavigationApi }).navigation;
    let leaving = false;
    const onNavigate = (event: Event) => {
      const e = event as NavigateEvent;
      if (leaving || e.navigationType !== 'traverse' || !e.cancelable) return;
      e.preventDefault();
      setLeave({
        go: () => {
          leaving = true;
          navigation?.traverseTo(e.destination.key);
        },
      });
    };

    window.addEventListener('beforeunload', onUnload);
    document.addEventListener('click', onClick, true);
    navigation?.addEventListener('navigate', onNavigate);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      document.removeEventListener('click', onClick, true);
      navigation?.removeEventListener('navigate', onNavigate);
    };
  }, [dirty, router]);

  return (
    <ConfirmDialog
      open={leave !== null}
      title="Leave without saving?"
      description="Your changes to this section are not saved and will be lost."
      confirmLabel="Leave without saving"
      busyLabel="Leaving…"
      destructive
      onConfirm={() => {
        setLeave(null);
        leave?.go();
      }}
      onClose={() => setLeave(null)}
    />
  );
}
