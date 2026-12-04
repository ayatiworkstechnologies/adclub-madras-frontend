import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils/cn';

export interface HighlightShape {
  /** Polygon in its own box, in design pixels at the 96px word size. */
  points: string;
  width: number;
  height: number;
  /** Offset of the shape's box from the word's right/top edges, in em of the word. */
  right: number;
  top: number;
}

/**
 * Hollow italic word with a yellow graphic block behind it ("DNA.",
 * "CREATIVITY"). Unlike `OutlineTabWord`, the letters are transparent so the
 * block (and the paper or green behind it) shows through the counters.
 * The block is yellow unless an ancestor sets `--outline-highlight-fill`.
 *
 * Hooks for animation: `[data-outline-word]` (letters) and
 * `[data-outline-highlight]` (the block wrapper).
 */
export function OutlineHighlightWord({
  text,
  shape,
  scale = 1.5,
  className,
  style,
}: {
  text: string;
  shape: HighlightShape;
  /** Word size relative to the heading (96 / 64 in the design). */
  scale?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const em = (px: number) => `${px / 96}em`;
  return (
    <span
      className={cn('relative isolate inline-block italic leading-none', className)}
      style={{ ...style, fontSize: `${scale}em` }}
    >
      <span
        aria-hidden
        data-outline-highlight
        className="pointer-events-none absolute -z-10 block"
        style={{ right: `${shape.right}em`, top: `${shape.top}em`, width: em(shape.width), height: em(shape.height) }}
      >
        <svg viewBox={`0 0 ${shape.width} ${shape.height}`} className="block size-full overflow-visible" focusable="false">
          <polygon points={shape.points} fill="var(--outline-highlight-fill, var(--yellow))" />
        </svg>
      </span>
      <span
        data-outline-word
        className="relative inline-block tracking-[0.016em] text-transparent [-webkit-text-stroke:max(1.5px,calc(var(--dp,1px)*2.3))_var(--ink)]"
      >
        {text}
      </span>
    </span>
  );
}
