'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

type Tone = 'success' | 'error';
interface Toast {
  id: number;
  tone: Tone;
  message: string;
}

const ToastContext = createContext<((tone: Tone, message: string) => void) | null>(null);

/** `const notify = useToast(); notify('success', 'Event published')` */
export function useToast() {
  const notify = useContext(ToastContext);
  if (!notify) throw new Error('useToast must be used inside the admin shell');
  return notify;
}

const SUCCESS_MS = 6000;

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  const [paused, setPaused] = useState(false);
  const { id, tone } = toast;

  // Errors stay until dismissed; successes wait while being read.
  useEffect(() => {
    if (tone === 'error' || paused) return;
    const timer = setTimeout(() => onDismiss(id), SUCCESS_MS);
    return () => clearTimeout(timer);
  }, [id, tone, paused, onDismiss]);

  const Icon = tone === 'error' ? CircleAlert : CircleCheck;
  return (
    <li
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-auto flex animate-[admin-pop-in_0.2s_var(--ease-out-expo)] items-start gap-3 border-2 border-ink bg-white py-2 pr-2 pl-4 shadow-hard"
    >
      <Icon aria-hidden size={22} className={cn('mt-1.5 shrink-0', tone === 'error' ? 'text-danger' : 'text-green')} />
      <p className="min-w-0 grow py-1.5 font-semibold [overflow-wrap:anywhere]">
        <span className="sr-only">{tone === 'error' ? 'Error: ' : 'Success: '}</span>
        {toast.message}
      </p>
      <button type="button" aria-label="Dismiss" onClick={() => onDismiss(id)} className="grid size-9 shrink-0 cursor-pointer place-items-center hover:bg-ink/8">
        <X aria-hidden size={18} />
      </button>
    </li>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const notify = useCallback((tone: Tone, message: string) => {
    const id = nextId.current++;
    setToasts((list) => [...list.slice(-2), { id, tone, message }]);
  }, []);
  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  return (
    <ToastContext value={notify}>
      {children}
      {/* Always mounted, so screen readers announce what is added. */}
      <ul aria-live="polite" aria-label="Notifications" className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </ul>
    </ToastContext>
  );
}
