'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, KeyRound, LogOut } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { useToast } from '@/components/admin/ui/Toaster';
import { roleLabels } from '@/lib/admin/modules';
import { logout } from '@/lib/api/auth';
import { cn } from '@/lib/utils/cn';
import type { CurrentUser } from '@/types';
import { ChangePasswordDialog } from './ChangePasswordDialog';

const initials = (name: string) => {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((w) => Array.from(w)[0] ?? '').join('').toUpperCase();
};

export function ProfileMenu({ user }: { user: CurrentUser }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [changing, setChanging] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const notify = useToast();
  const roles = roleLabels(user.roles).join(', ');

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onLogout = async () => {
    setPending(true);
    try {
      await logout();
      // Full load, so no signed-in page stays in the client router cache.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign('/login');
    } catch {
      setPending(false);
      notify('error', 'You are still logged in. Check your connection and log out again.');
    }
  };

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button ref={trigger} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="flex min-h-11 cursor-pointer items-center gap-2.5 px-1.5 hover:bg-ink/8">
        <span aria-hidden className="grid size-9 place-items-center bg-green text-base font-bold text-white">
          {initials(user.full_name)}
        </span>
        <span className="sr-only">Account menu for </span>
        <span className="max-w-44 truncate text-left font-semibold max-md:sr-only">{user.full_name}</span>
        <ChevronDown aria-hidden size={16} className={cn('transition-transform', open && 'rotate-180')} />
      </button>
      <div id={id} hidden={!open} className="absolute top-full right-0 z-40 mt-2 w-[min(18rem,calc(100vw-2rem))] animate-[admin-pop-in_0.16s_var(--ease-out-expo)] border-2 border-ink bg-white shadow-hard">
        <div className="border-b-2 border-ink p-4 [overflow-wrap:anywhere]">
          <p className="text-lg leading-tight font-bold">{user.full_name}</p>
          <p className="mt-1 text-ink/75">{user.email}</p>
          {roles && <p className="mt-2 font-semibold text-green">{roles}</p>}
        </div>
        <div className="p-2">
          <AdminButton
            variant="quiet"
            onClick={() => {
              setOpen(false);
              setChanging(true);
            }}
            className="w-full justify-start!"
          >
            <KeyRound aria-hidden size={18} />
            Change password
          </AdminButton>
          <AdminButton variant="quiet" busy={pending} busyLabel="Logging out…" onClick={onLogout} className="w-full justify-start!">
            <LogOut aria-hidden size={18} />
            Log out
          </AdminButton>
        </div>
      </div>
      <ChangePasswordDialog open={changing} onClose={() => setChanging(false)} />
    </div>
  );
}
