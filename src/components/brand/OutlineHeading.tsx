import { cn } from '@/lib/utils/cn';
import type { ElementType, ReactNode } from 'react';

interface Props {
  as?: ElementType;
  /** Text before the outlined word, e.g. "THE" */
  before?: ReactNode;
  /** Outlined word shown on a tilted yellow tab, e.g. "HEARTBEAT" */
  outlined: string;
  /** Text after the outlined word */
  after?: ReactNode;
  className?: string;
}

export function OutlineHeading({ as: Tag = 'h2', before, outlined, after, className }: Props) {
  return (
    <Tag className={cn('leading-none', className)}>
      {before && <span>{before} </span>}
      <span className="relative inline-block">
        <span aria-hidden className="absolute -inset-x-2 -inset-y-1 -z-10 rotate-3 bg-yellow" />
        <span className="outline-text">{outlined}</span>
      </span>
      {after && <span> {after}</span>}
    </Tag>
  );
}
