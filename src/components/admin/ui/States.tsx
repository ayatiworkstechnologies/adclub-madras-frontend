'use client';

import { useRouter } from 'next/navigation';
import { useTransition, type ReactNode } from 'react';
import { AdminButton } from './Button';

/** Nothing to show: says why, and offers the next step when there is one. `icon` is an element, so server components can pass it. */
export function AdminEmpty({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      {icon && <div className="mb-3 text-ink/60">{icon}</div>}
      <p className="text-lg font-bold">{title}</p>
      {description && <p className="mt-1 max-w-[46ch] text-ink/75">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** A failed load. Without `onRetry` it reloads the server data for the page. */
export function AdminError({ title, description, onRetry }: { title: string; description: string; onRetry?: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <div role="alert" className="border-2 border-danger bg-white p-5">
      <p className="text-lg font-bold text-danger">{title}</p>
      <p className="mt-1 max-w-[65ch]">{description}</p>
      <AdminButton className="mt-4" busy={pending} busyLabel="Trying again…" onClick={() => startTransition(() => (onRetry ? onRetry() : router.refresh()))}>
        Try again
      </AdminButton>
    </div>
  );
}
