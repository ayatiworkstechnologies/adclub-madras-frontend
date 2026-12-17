'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { AdminButton } from './Button';

interface Props {
  open: boolean;
  title: string;
  /** Called for Escape, the close button and clicks on the backdrop. */
  onClose: () => void;
  /** While true the dialog cannot be dismissed. */
  busy?: boolean;
  footer?: ReactNode;
  /** `lg` is for browsing and two-column content. */
  size?: 'md' | 'lg';
  /** Set to false when the content should touch the edges. */
  padded?: boolean;
  children: ReactNode;
}

/** Modal on the native `<dialog>`, which keeps focus inside and returns it on close. */
export function Dialog({ open, title, onClose, busy = false, footer, size = 'md', padded = true, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      data-admin-dialog
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      // Covers closes the browser forces, so `open` never goes stale.
      onClose={() => open && onClose()}
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}
      className={cn(
        'm-auto max-h-[calc(100dvh-2rem)] overflow-y-auto border-2 border-ink bg-white text-ink shadow-hard open:animate-[admin-pop-in_0.18s_var(--ease-out-expo)]',
        size === 'lg' ? 'w-[min(72rem,calc(100vw-2rem))]' : 'w-[min(34rem,calc(100vw-2rem))]',
      )}
    >
      <div className="flex items-start justify-between gap-4 border-b-2 border-ink py-3 pr-3 pl-5">
        <h2 id={id} className="py-1 text-[1.5rem] leading-tight font-bold normal-case not-italic">
          {title}
        </h2>
        <button type="button" aria-label="Close" disabled={busy} onClick={onClose} className="grid size-10 shrink-0 cursor-pointer place-items-center hover:bg-ink/8 disabled:opacity-40">
          <X aria-hidden size={20} />
        </button>
      </div>
      <div className={cn('@container', padded && 'p-5')}>{children}</div>
      {footer && <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-3 border-t-2 border-ink bg-white px-5 py-4">{footer}</div>}
    </dialog>
  );
}

interface ConfirmProps {
  open: boolean;
  title: string;
  /** Say what will happen and whether it can be undone. */
  description: string;
  /** Names the action, e.g. "Delete album". */
  confirmLabel: string;
  busyLabel: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ open, title, description, confirmLabel, busyLabel, destructive = false, busy = false, onConfirm, onClose }: ConfirmProps) {
  return (
    <Dialog
      open={open}
      title={title}
      busy={busy}
      onClose={onClose}
      footer={
        <>
          <AdminButton disabled={busy} onClick={onClose}>
            Cancel
          </AdminButton>
          <AdminButton variant={destructive ? 'danger' : 'primary'} busy={busy} busyLabel={busyLabel} onClick={onConfirm}>
            {confirmLabel}
          </AdminButton>
        </>
      }
    >
      <p>{description}</p>
    </Dialog>
  );
}
