import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/** Grey bar standing in for content. Size it with `className`. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn('block animate-[admin-pulse_1.6s_ease-in-out_infinite] bg-ink/12', className)} />;
}

/** Wraps skeletons and tells screen readers, once, that something is loading. */
export function LoadingRegion({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
