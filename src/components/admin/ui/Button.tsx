import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

type Variant = 'primary' | 'secondary' | 'danger' | 'quiet';
type Size = 'md' | 'sm';

const variants: Record<Variant, string> = {
  primary: 'border-ink bg-yellow text-ink hover:bg-ink hover:text-yellow',
  secondary: 'border-ink bg-white text-ink hover:bg-ink hover:text-ivory',
  danger: 'border-danger bg-danger text-white hover:border-ink hover:bg-ink',
  quiet: 'border-transparent text-ink hover:bg-ink/8',
};

const sizes: Record<Size, string> = { md: 'min-h-11 px-4 text-body', sm: 'min-h-9 px-3 text-base' };

/** For controls that are neither a button nor a page link, such as a file download. */
export const adminButtonClass = (variant: Variant = 'secondary', size: Size = 'md', className?: string) =>
  cn(
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border-2 font-semibold transition-colors',
    'disabled:pointer-events-none disabled:opacity-45',
    variants[variant],
    sizes[size],
    className,
  );

interface Look {
  variant?: Variant;
  size?: Size;
}

/** CMS button. `busy` disables it and swaps the label for `busyLabel`. */
export function AdminButton({
  variant = 'secondary',
  size = 'md',
  busy = false,
  busyLabel,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ComponentProps<'button'> & Look & { busy?: boolean; busyLabel?: string }) {
  return (
    <button type={type} disabled={disabled || busy} aria-busy={busy || undefined} className={adminButtonClass(variant, size, className)} {...rest}>
      {busy && busyLabel ? busyLabel : children}
    </button>
  );
}

export function AdminLinkButton({ variant = 'secondary', size = 'md', className, ...rest }: ComponentProps<typeof Link> & Look) {
  return <Link className={adminButtonClass(variant, size, className)} {...rest} />;
}
