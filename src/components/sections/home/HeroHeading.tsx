import { Fragment } from 'react';
import { cn } from '@/lib/utils/cn';
import { OutlineTabWord } from '@/components/brand/OutlineTabWord';
import type { HeadingLine, HeadingSegment } from '@/types/homepage';

/**
 * Hero H1. Each line sits in a clip-path mask so it can rise into view
 * (the mask is padded so italic overhangs and the yellow tab are never cut).
 * Sizes are expressed in `--dp` (one design pixel of the 1440 artboard) on
 * desktop and fluid clamps below it.
 */

const lineSize: Record<NonNullable<HeadingLine['size']>, string> = {
  lg: 'text-[clamp(2.9rem,12.4vw,5.75rem)] lg:text-[calc(var(--dp)*76)]',
  md: 'text-[clamp(2.45rem,10.45vw,4.85rem)] lg:text-[calc(var(--dp)*64)]',
};

function Segment({ segment }: { segment: HeadingSegment }) {
  if (segment.emphasis === 'outline-tab') return <OutlineTabWord text={segment.text} />;
  return <>{segment.text}</>;
}

export function HeroHeading({ id, lines, className }: { id?: string; lines: HeadingLine[]; className?: string }) {
  return (
    <h1 id={id} className={cn('font-display font-bold not-italic text-ink', className)}>
      {lines.map((line, i) => (
        <span
          key={i}
          data-hero-line
          className={cn(
            'block leading-[1.2] [clip-path:inset(-0.75em_-0.3em_-0.14em_-0.3em)]',
            lineSize[line.size ?? 'lg'],
          )}
        >
          <span data-hero-line-inner data-anim-hide className="block italic">
            {line.segments.map((segment, j) => (
              <Fragment key={j}>
                {j > 0 && ' '}
                <Segment segment={segment} />
              </Fragment>
            ))}
          </span>
        </span>
      ))}
    </h1>
  );
}
