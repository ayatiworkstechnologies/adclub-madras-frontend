import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Magnetic } from '@/components/animations/Magnetic';
import { cn } from '@/lib/utils/cn';
import type { CtaLink } from '@/types/homepage';

/** Hand-drawn ink frame used by the `offset` variant (thick left/bottom edges), relative to the 211 x 40 button. */
const OFFSET_FRAME = {
  viewBox: '-6 -2.55 220.04 48.14',
  d: 'M0 0C8.37 0.1 16.73 0.2 25.1 0.3C87.07 1.04 149.03 1.78 211 2.52L208.48 0C208.32 13.33 208.16 26.67 208 40L211 37C140.67 36.16 70.33 35.32 0 34.48L5.52 40C5.58 35.03 5.64 30.07 5.7 25.1C5.8 16.73 5.9 8.37 6 0C2 0 -2 0 -6 0C-5.9 8.37 -5.8 16.73 -5.7 25.1C-5.64 30.07 -5.58 35.03 -5.52 40L-5.46 45.59L0 45.52C70.33 44.68 140.67 43.84 211 43L214.04 42.96L214 40C213.84 26.67 213.68 13.33 213.52 0L213.49 -2.55L211 -2.52C149.03 -1.78 87.07 -1.04 25.1 -0.3C16.73 -0.2 8.37 -0.1 0 0L-6 0.07L-6 0L6 0L0 0Z',
};

/**
 * Yellow editorial CTA ("Explore Our Journey" / "Explore MADDYS" in the
 * design): label and arrow-up-right inside an ink frame.
 *  - `frame="top-right"`: thin ink edges on top/right (Heartbeat).
 *  - `frame="offset"`: hand-drawn frame with heavy left/bottom edges (MADDYS).
 *
 * Interaction: an ink panel sweeps in from the left behind the label (which
 * turns yellow), the arrow flies out top-right and a twin flies in from the
 * bottom-left. Identical on keyboard focus. The magnetic pull only activates
 * on fine pointers with motion allowed (handled by <Magnetic />).
 */
export function ArrowCta({
  cta,
  className,
  frame = 'top-right',
  press = false,
}: {
  cta: CtaLink;
  className?: string;
  frame?: 'top-right' | 'offset';
  /** Small press-down on click/tap (button sinks into its ink frame). */
  press?: boolean;
}) {
  return (
    <Magnetic strength={0.22} innerStrength={0.1} className={cn(frame === 'offset' && 'relative isolate flex w-fit', className)}>
      {frame === 'offset' && (
        <svg
          aria-hidden
          focusable="false"
          viewBox={OFFSET_FRAME.viewBox}
          className="pointer-events-none absolute left-[-6px] top-[-2.55px] -z-10 h-[calc(100%+8.14px)] w-[calc(100%+9.04px)] overflow-visible"
          preserveAspectRatio="none"
        >
          <path d={OFFSET_FRAME.d} fill="var(--ink)" />
        </svg>
      )}
      <Link
        href={cta.href}
        aria-label={cta.ariaLabel}
        className={cn(
          'group/cta relative isolate inline-flex h-10 items-center gap-[1.9em] overflow-hidden bg-yellow pl-8 pr-9',
          frame === 'top-right' && 'border-r-[3px] border-t-2 border-ink',
          'font-display text-base font-semibold tracking-[0.045em] text-ink',
          'transition-colors duration-500 ease-(--ease-out-expo) hover:text-yellow focus-visible:text-yellow',
          press && 'transition-[color,translate] active:translate-x-[-1px] active:translate-y-[2px] active:duration-100',
        )}
      >
        {/* Fill sweep */}
        <span
          aria-hidden
          className="absolute inset-0 -z-10 origin-left scale-x-0 bg-ink transition-transform duration-500 ease-(--ease-out-expo) group-hover/cta:scale-x-100 group-focus-visible/cta:scale-x-100"
        />
        <span data-magnetic-inner className="flex items-center gap-[1.9em]">
          <span>{cta.label}</span>
          {/* Arrow swap */}
          <span aria-hidden className="relative block size-3.5 overflow-hidden">
            <ArrowUpRight
              strokeWidth={2.5}
              className="absolute inset-0 size-3.5 transition-transform duration-500 ease-(--ease-out-expo) group-hover/cta:translate-x-full group-hover/cta:-translate-y-full group-focus-visible/cta:translate-x-full group-focus-visible/cta:-translate-y-full"
            />
            <ArrowUpRight
              strokeWidth={2.5}
              className="absolute inset-0 size-3.5 -translate-x-full translate-y-full transition-transform duration-500 ease-(--ease-out-expo) group-hover/cta:translate-x-0 group-hover/cta:translate-y-0 group-focus-visible/cta:translate-x-0 group-focus-visible/cta:translate-y-0"
            />
          </span>
        </span>
      </Link>
    </Magnetic>
  );
}
