import { Fragment } from 'react';
import { OutlineHighlightWord, type HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { cn } from '@/lib/utils/cn';
import type { HeadingLine } from '@/types/homepage';

/**
 * About Us poster headline: solid condensed caps (64px at 1440) with one
 * hollow italic word on its yellow block ("CREATIVE", "REMARKABLE").
 *
 * Animation hooks: each solid run is `[data-about-rise]` inside its own clip
 * mask; the hollow word exposes `[data-outline-word]` / `[data-outline-highlight]`.
 * Below 1024px (or 768px with `stackBelow="md"`) the hollow word drops onto its own line.
 */
export function AboutHeading({
  as: Tag = 'h2',
  id,
  text,
  lines,
  shape,
  stackBelow = 'lg',
  className,
  outlineClassName,
}: {
  as?: 'h1' | 'h2';
  id: string;
  /** Plain heading for screen readers. */
  text: string;
  lines: HeadingLine[];
  shape: HighlightShape;
  /** Breakpoint below which the hollow word drops onto its own line (`none`: it never does). */
  stackBelow?: 'md' | 'lg' | 'none';
  className?: string;
  /** Extra classes for the hollow word (use `!` to override its default spacing). */
  outlineClassName?: string;
}) {
  return (
    <Tag
      id={id}
      aria-label={text}
      className={cn(
        'isolate font-poster text-[clamp(2.6rem,12.5vw,4rem)] font-normal not-italic leading-[1.08] md:leading-[1.3] tracking-[-0.015em] text-ink lg:text-[calc(var(--dp)*64)]',
        className,
      )}
    >
      {lines.map((line, i) => (
        <span key={i} aria-hidden className="block whitespace-nowrap">
          {line.segments.map((segment, j) => (
            <Fragment key={j}>
              {j > 0 && ' '}
              {segment.emphasis === 'outline-highlight' ? (
                <OutlineHighlightWord
                  text={segment.text}
                  shape={shape}
                  className={cn(
                    'font-display font-extrabold lg:-mt-[0.21em] lg:ml-[-0.08em] [&_[data-outline-word]]:tracking-normal max-lg:[&_[data-outline-word]]:[-webkit-text-stroke-width:2.2px]',
                    stackBelow === 'lg'
                      ? 'max-lg:mt-[0.12em] max-lg:block max-lg:w-fit'
                      : stackBelow === 'md'
                        ? 'max-md:mt-[0.12em] max-md:block max-md:w-fit md:-mt-[0.21em] md:ml-[-0.08em]'
                        : '-mt-[0.21em] ml-[-0.08em]',
                    outlineClassName,
                  )}
                />
              ) : (
                <span data-about-mask className="inline-block [clip-path:inset(-0.3em_-0.2em_-0.12em_-0.2em)]">
                  <span data-about-rise data-anim-hide className="inline-block">
                    {segment.text}
                  </span>
                </span>
              )}
            </Fragment>
          ))}
        </span>
      ))}
    </Tag>
  );
}
