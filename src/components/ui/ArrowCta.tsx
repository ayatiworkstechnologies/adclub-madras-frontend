import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Magnetic } from '@/components/animations/Magnetic';
import { cn } from '@/lib/utils/cn';
import type { CtaLink } from '@/types/homepage';

/**
 * Yellow editorial CTA ("Explore Our Journey" in the design): ink frame on the
 * top/right edges, label and arrow-up-right.
 *
 * Interaction: an ink panel sweeps in from the left behind the label (which
 * turns yellow), the arrow flies out top-right and a twin flies in from the
 * bottom-left. Identical on keyboard focus. The magnetic pull only activates
 * on fine pointers with motion allowed (handled by <Magnetic />).
 */
export function ArrowCta({ cta, className }: { cta: CtaLink; className?: string }) {
  return (
    <Magnetic strength={0.22} innerStrength={0.1} className={className}>
      <Link
        href={cta.href}
        aria-label={cta.ariaLabel}
        className={cn(
          'group/cta relative isolate inline-flex h-10 items-center gap-[1.9em] overflow-hidden bg-yellow pl-8 pr-9',
          'border-r-[3px] border-t-2 border-ink font-display text-base font-semibold tracking-[0.045em] text-ink',
          'transition-colors duration-500 ease-(--ease-out-expo) hover:text-yellow focus-visible:text-yellow',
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
