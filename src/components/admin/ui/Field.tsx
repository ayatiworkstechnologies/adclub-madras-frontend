'use client';

import { useId, type ComponentProps, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
}

const control = (error?: string) =>
  cn('w-full border-2 bg-white px-3 text-body text-ink placeholder:text-ink/55 disabled:bg-ink/5 disabled:text-ink/60', error ? 'border-danger' : 'border-ink');

const describedBy = (id: string, hint?: string, error?: string) => [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

function Messages({ id, hint, error, className }: { id: string; hint?: string; error?: string; className?: string }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className={cn('mt-1 text-base text-ink/70', className)}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className={cn('mt-1 text-base font-semibold text-danger', className)}>
          {error}
        </p>
      )}
    </>
  );
}

function Field({ id, label, hint, error, required, className, children }: FieldProps & { id: string; required?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={id} className="mb-1 block font-semibold">
        {label}
        {required === false && <span className="font-normal text-ink/70"> (optional)</span>}
      </label>
      {children}
      <Messages id={id} hint={hint} error={error} />
    </div>
  );
}

/* Each control spreads native props (including `ref`), so `{...register('name')}` works as is.
   Pass `required={false}` to mark a field optional. */

export function TextField({ label, hint, error, className, required, ...rest }: FieldProps & ComponentProps<'input'>) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <input id={id} aria-required={required || undefined} aria-invalid={!!error} aria-describedby={describedBy(id, hint, error)} className={cn(control(error), 'h-11')} {...rest} />
    </Field>
  );
}

/** Grows with its text (where the browser supports it), from `rows` lines up to most of the screen, so nothing typed is hidden. */
export function TextAreaField({ label, hint, error, className, required, rows = 4, ...rest }: FieldProps & ComponentProps<'textarea'>) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea
        id={id}
        rows={rows}
        aria-required={required || undefined}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, hint, error)}
        style={{ minHeight: `calc(${rows}lh + 1rem + 4px)` }}
        className={cn(control(error), 'block max-h-[70vh] py-2 [field-sizing:content]')}
        {...rest}
      />
    </Field>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export function SelectField({ label, hint, error, className, required, options, ...rest }: FieldProps & ComponentProps<'select'> & { options: SelectOption[] }) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
      <div className="relative">
        <select id={id} aria-required={required || undefined} aria-invalid={!!error} aria-describedby={describedBy(id, hint, error)} className={cn(control(error), 'h-11 appearance-none pr-10')} {...rest}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden size={18} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2" />
      </div>
    </Field>
  );
}

export function CheckboxField({ label, hint, error, className, ...rest }: FieldProps & ComponentProps<'input'>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
        <input id={id} type="checkbox" aria-invalid={!!error} aria-describedby={describedBy(id, hint, error)} className="size-5 shrink-0 accent-green" {...rest} />
        {label}
      </label>
      <Messages id={id} hint={hint} error={error} className="mt-0! pl-8" />
    </div>
  );
}
