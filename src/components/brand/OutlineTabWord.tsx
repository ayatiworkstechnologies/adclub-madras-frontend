import { cn } from '@/lib/utils/cn';

interface OutlineTabWordProps {
  text: string;
  /** Word size relative to the surrounding line (the design sets these words larger). */
  scale?: number;
  /** Fine placement of the tab, in em of the word. The tab is anchored to the word's end. */
  tabRight?: number;
  tabTop?: number;
  className?: string;
}

/**
 * The signature outlined word with a tilted yellow tab behind its last letters
 * ("YEARS", "HEARTBEAT"). The tab sits above the text with `mix-blend-darken`,
 * which keeps the ink stroke and turns the ivory fill yellow where they overlap.
 *
 * Animation hooks: `data-outline-word` (the word) and `data-outline-tab` (the tab).
 */
export function OutlineTabWord({ text, scale = 1.2632, tabRight = -0.071, tabTop = -0.323, className }: OutlineTabWordProps) {
  return (
    <span className={cn('relative inline-block italic leading-none', className)} style={{ fontSize: `${scale}em` }}>
      <span
        data-outline-word
        className="relative inline-block text-ivory [-webkit-text-stroke:max(3px,calc(var(--dp,1px)*4))_var(--ink)] [paint-order:stroke_fill]"
      >
        {text}
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute h-[1.329em] w-[0.883em] rotate-[11.2deg] mix-blend-darken"
        style={{ right: `${tabRight}em`, top: `${tabTop}em` }}
      >
        <span data-outline-tab data-hero-tab className="block h-full w-full bg-yellow" />
      </span>
    </span>
  );
}
