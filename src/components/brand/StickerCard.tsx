import { cn } from '@/lib/utils/cn';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  tone?: 'yellow' | 'charcoal' | 'cream';
  /** Tilt in degrees. Keep between -4 and 4 per the design rules. */
  tilt?: number;
  className?: string;
}

const tones = {
  yellow: 'bg-yellow text-ink',
  charcoal: 'bg-charcoal text-white',
  cream: 'bg-cream-dark text-ink',
};

export function StickerCard({ children, tone = 'yellow', tilt = -2, className }: Props) {
  const safeTilt = Math.max(-4, Math.min(4, tilt));
  return (
    <div
      style={{ transform: `rotate(${safeTilt}deg)` }}
      className={cn('border-2 border-ink p-5 shadow-hard', tones[tone], className)}
    >
      {children}
    </div>
  );
}
