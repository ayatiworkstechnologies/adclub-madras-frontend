import { cn } from '@/lib/utils/cn';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  tone?: 'cream' | 'green' | 'yellow';
  className?: string;
  id?: string;
}

const tones = {
  cream: 'bg-transparent text-ink',
  green: 'bg-green text-white',
  yellow: 'bg-yellow text-ink',
};

export function SectionWrapper({ children, tone = 'cream', className, id }: Props) {
  return (
    <section id={id} className={cn('section-pad relative overflow-hidden', tones[tone], className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}
