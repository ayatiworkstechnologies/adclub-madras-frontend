'use client';

import { useId, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/**
 * The approved green form design (Careers "Post a Job", Contact): textured green
 * panel, yellow uppercase labels, underlined ivory fields, yellow Submit with an
 * ink offset shadow.
 */

/** Underlined field on the green panel. */
export const GREEN_FIELD =
  'w-full border-0 border-b border-ivory/70 bg-transparent px-3 py-3 font-display text-[0.95rem] tracking-[0.04em] text-ivory outline-none transition-colors placeholder:text-ivory/85 focus-visible:border-yellow focus-visible:shadow-none focus-visible:outline-none aria-[invalid=true]:border-[#ffb4a8] lg:text-[max(13px,calc(var(--dp)*16))]';

export function GreenFormPanel({ title, subtitle, className, children }: { title?: string; subtitle?: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn('relative isolate overflow-hidden bg-green-light px-6 py-8 text-ivory sm:px-10 lg:px-[calc(var(--dp)*56)] lg:py-[calc(var(--dp)*52)]', className)}>
      <div aria-hidden className="paper-texture absolute inset-0 -z-10 opacity-30 mix-blend-multiply" />
      {title && <h3 className="mb-2 font-poster text-[2rem] font-normal not-italic uppercase leading-none text-yellow lg:text-[calc(var(--dp)*44)]">{title}</h3>}
      {subtitle && <p className="font-display text-[0.95rem] font-medium text-ivory/85">{subtitle}</p>}
      {children}
    </div>
  );
}

/** Form grid: two columns from 640px. */
export const GREEN_FORM_GRID = 'grid gap-x-[clamp(2rem,6vw,4.5rem)] gap-y-8 sm:grid-cols-2 lg:gap-y-[calc(var(--dp)*40)]';

/** Label + control + error. The control gets `id` and the ARIA wiring through the render prop. */
export function GreenField({
  label,
  required,
  error,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={id} className="font-display text-[1rem] font-bold uppercase text-yellow lg:text-[max(14px,calc(var(--dp)*18))]">
        {label}
        {required && <span aria-hidden> *</span>}
      </label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': error ? errorId : undefined })}
      {error && (
        <p id={errorId} className="font-display text-[0.8rem] font-semibold text-[#ffb4a8]">
          {error}
        </p>
      )}
    </div>
  );
}

/** Yellow Submit button plus the result message, spanning both columns. */
export function GreenSubmit({
  label,
  submitting,
  status,
  successMessage,
  errorMessage,
}: {
  label: string;
  submitting: boolean;
  status: 'idle' | 'success' | 'error';
  successMessage: string;
  errorMessage: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
      <button
        type="submit"
        disabled={submitting}
        className="group inline-flex items-center gap-10 border-2 border-ink bg-yellow px-6 py-3 font-display text-[0.95rem] font-bold leading-none text-ink shadow-[-5px_5px_0_0_var(--ink)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[-7px_7px_0_0_var(--ink)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-wait disabled:opacity-60"
      >
        {submitting ? 'Submitting…' : label}
        <ArrowUpRight aria-hidden size={17} strokeWidth={2.2} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </button>
      <p role="status" className={cn('font-display text-[0.9rem] font-bold', status === 'error' ? 'text-[#ffb4a8]' : 'text-yellow')}>
        {status === 'success' ? successMessage : status === 'error' ? errorMessage : ''}
      </p>
    </div>
  );
}
