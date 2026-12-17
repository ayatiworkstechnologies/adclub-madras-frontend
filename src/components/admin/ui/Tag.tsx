import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export type TagTone = 'neutral' | 'positive' | 'attention' | 'danger' | 'muted';

const tones: Record<TagTone, string> = {
  neutral: 'border-ink bg-white text-ink',
  positive: 'border-green bg-green text-white',
  attention: 'border-ink bg-yellow text-ink',
  danger: 'border-danger bg-white text-danger',
  muted: 'border-ink/35 bg-transparent text-ink/70',
};

/** Short status word. The text carries the meaning; the colour only supports it. */
export function Tag({ tone = 'neutral', className, children }: { tone?: TagTone; className?: string; children: ReactNode }) {
  return <span className={cn('inline-block border px-2 text-[0.9375rem] leading-6 font-semibold whitespace-nowrap', tones[tone], className)}>{children}</span>;
}
