import { Fragment } from 'react';
import { OutlineHighlightWord, type HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { OutlineTabWord } from '@/components/brand/OutlineTabWord';
import { cn } from '@/lib/utils/cn';
import type { HeadingLine } from '@/types/homepage';

/**
 * Poster headline used by Advertising DNA and MADDYS: solid condensed caps
 * with an oversized hollow italic word sitting on the same baseline.
 *
 * Each line sits in its own mask (`[data-story-line]` inside a clipped span)
 * so it can rise into view; screen readers get the plain `text` once.
 */
export function StoryHeading({
  id,
  text,
  lines,
  shape,
  outlineGap = 0,
  outlineClassName,
  className,
}: {
  id: string;
  text: string;
  lines: HeadingLine[];
  /** Yellow block drawn behind `outline-highlight` words. */
  shape: HighlightShape;
  /** Extra space before the outline word, in em of the heading. */
  outlineGap?: number;
  /** Extra classes for the outline word (e.g. to drop it onto its own line on small screens). */
  outlineClassName?: string;
  className?: string;
}) {
  return (
    <h2
      id={id}
      aria-label={text}
      className={cn('isolate font-poster font-normal not-italic leading-[1.3] tracking-[-0.015em] text-ink', className)}
    >
      {lines.map((line, i) => (
        <span key={i} aria-hidden data-story-mask className="block">
          <span data-story-line data-anim-hide className="block whitespace-nowrap">
            {line.segments.map((segment, j) => (
              <Fragment key={j}>
                {j > 0 && ' '}
                {segment.emphasis === 'outline-highlight' ? (
                  <OutlineHighlightWord
                    text={segment.text}
                    shape={shape}
                    className={cn('font-display font-bold', outlineClassName)}
                    style={outlineGap ? { marginLeft: `${outlineGap / 1.5}em` } : undefined}
                  />
                ) : segment.emphasis === 'outline-tab' ? (
                  <OutlineTabWord text={segment.text} scale={1.5} tabRight={-0.01} tabTop={-0.125} className="font-display font-bold" />
                ) : (
                  segment.text
                )}
              </Fragment>
            ))}
          </span>
        </span>
      ))}
    </h2>
  );
}
