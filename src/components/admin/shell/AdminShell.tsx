'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ExternalLink, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ToastProvider } from '@/components/admin/ui/Toaster';
import { SIDEBAR_COOKIE } from '@/lib/admin/sidebar';
import { cn } from '@/lib/utils/cn';
import type { CurrentUser } from '@/types';
import { Breadcrumbs } from './Breadcrumbs';
import { ProfileMenu } from './ProfileMenu';
import { SidebarNav } from './SidebarNav';

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/admin/dashboard" onClick={onClick} aria-label="CMS dashboard" className="block w-fit text-ivory">
      <Logo aria-hidden className="h-auto w-28" />
    </Link>
  );
}

/** The frame around every admin page: sidebar, header and notifications. */
export function AdminShell({ user, initialCollapsed, children }: { user: CurrentUser; initialCollapsed: boolean; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const drawer = useRef<HTMLDialogElement>(null);
  const closeDrawer = () => drawer.current?.close();

  // The drawer has no place on desktop: close it if the window grows past the breakpoint.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const onChange = () => {
      if (desktop.matches) drawer.current?.close();
    };
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    // A cookie, not localStorage, so the server renders the right width first time.
    document.cookie = `${SIDEBAR_COOKIE}=${next ? 'collapsed' : 'expanded'}; path=/admin; max-age=31536000; samesite=lax`;
  };

  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <ToastProvider>
      <a href="#admin-content" className="sr-only z-50 bg-yellow px-4 py-2 font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <div className="flex min-h-dvh bg-ivory">
        <aside className={cn('sticky top-0 hidden h-dvh shrink-0 flex-col bg-charcoal text-ivory transition-[width] duration-300 ease-out-expo lg:flex', collapsed ? 'w-[4.5rem]' : 'w-64')}>
          <div className={cn('flex h-[4.5rem] shrink-0 items-center', collapsed ? 'justify-center' : 'justify-between pr-3 pl-6')}>
            {!collapsed && <Brand />}
            <button type="button" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} onClick={toggle} className="grid size-10 cursor-pointer place-items-center hover:bg-ivory/12">
              <ToggleIcon aria-hidden size={20} strokeWidth={1.75} />
            </button>
          </div>
          <div className="term-scroll min-h-0 grow overflow-x-hidden overflow-y-auto p-3 pb-6">
            <SidebarNav permissions={user.permissions} collapsed={collapsed} />
          </div>
        </aside>

        <dialog
          ref={drawer}
          data-admin-dialog
          aria-label="Admin menu"
          onMouseDown={(e) => e.target === e.currentTarget && closeDrawer()}
          className="m-0 h-dvh max-h-none w-[min(19rem,calc(100vw-3rem))] max-w-none flex-col bg-charcoal text-ivory open:flex open:animate-[admin-drawer-in_0.3s_var(--ease-out-expo)]"
        >
          <div className="flex h-[4.5rem] shrink-0 items-center justify-between pr-3 pl-6">
            <Brand onClick={closeDrawer} />
            <button type="button" aria-label="Close menu" onClick={closeDrawer} className="grid size-11 cursor-pointer place-items-center hover:bg-ivory/12">
              <X aria-hidden size={22} />
            </button>
          </div>
          <div className="term-scroll min-h-0 grow overflow-y-auto p-3 pb-6">
            <SidebarNav permissions={user.permissions} onNavigate={closeDrawer} />
          </div>
        </dialog>

        <div className="flex min-w-0 grow flex-col">
          <header className="sticky top-0 z-30 border-b-2 border-ink bg-ivory">
            <div className="mx-auto flex h-16 w-full max-w-[1760px] items-center gap-3 px-4 sm:px-6 lg:h-[4.5rem] lg:px-10">
              <button type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()} className="-ml-2 grid size-11 shrink-0 cursor-pointer place-items-center hover:bg-ink/8 lg:hidden">
                <Menu aria-hidden size={24} />
              </button>
              <Breadcrumbs permissions={user.permissions} />
              <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">
                <a href="/" target="_blank" rel="noopener" className="flex min-h-11 items-center gap-2 px-2 font-semibold hover:bg-ink/8 max-sm:hidden">
                  View website
                  <ExternalLink aria-hidden size={16} />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <ProfileMenu user={user} />
              </div>
            </div>
          </header>
          <main id="admin-content" tabIndex={-1} className="mx-auto w-full max-w-[1760px] grow px-4 py-6 outline-none focus-visible:shadow-none focus-visible:outline-none sm:px-6 lg:px-10 lg:py-9">
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
