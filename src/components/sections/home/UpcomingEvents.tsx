'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { EventPaperFloatAnimation } from '@/components/animations/EventPaperFloatAnimation';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { ArrowCta } from '@/components/ui/ArrowCta';
import type { UpcomingEventsSection } from '@/types/homepage';
import { StoryHeading } from './StoryHeading';
import { EVENTS_HIGHLIGHT } from './upcoming-events-artwork';
import { useUpcomingEventsAnimation } from './useUpcomingEventsAnimation';

/** Yellow block behind "EVENTS.", anchored to the word's right/top edges (em of the 96px word). */
const EVENTS_SHAPE: HighlightShape = { ...EVENTS_HIGHLIGHT, right: -0.314, top: -0.194 };

/**
 * "UPCOMING EVENTS." — featured events on torn-paper tickets.
 *
 * Desktop (>=1024px) reproduces the 1440 artboard (578px tall) with `--dp`:
 * centred headline with the crowned mascot hanging from the "U", the
 * description with the yellow "View All Events" button centred under
 * it, then four tickets in the approved composition (<EventPaperFloatAnimation />;
 * the outer two sit high and bleed off the page edges). Below 1024px:
 * heading, description, button, then a staggered ticket column. No
 * events: a short message.
 */
export function UpcomingEvents({ content }: { content: UpcomingEventsSection }) {
  const ref = useRef<HTMLElement>(null);
  useUpcomingEventsAnimation(ref);
  const art = content.decorativeAssets;
  const titleId = `${content.sectionId}-title`;
  const hasEvents = content.events.length > 0;

  return (
    <div className="@container relative isolate overflow-x-clip">
      <section
        ref={ref}
        id={content.sectionId}
        data-anim-scope
        aria-labelledby={titleId}
        className="relative pb-10 pt-10 [--dp:calc(min(100cqw,1440px)/1440)] sm:pb-14 sm:pt-14 lg:h-[calc(var(--dp)*578)] lg:p-0"
      >
        <div className="container-frame relative z-10 lg:static lg:h-full lg:px-0">
          {/* ---------------- Headline + mascot ---------------- */}
          <div className="relative pl-[0.95em] text-[clamp(2.3rem,11vw,3.6rem)] md:text-[min(4rem,calc((100vw-2*var(--gutter))/9.6))] lg:absolute lg:left-[calc(50%+var(--dp)*-303.7)] lg:top-[calc(var(--dp)*47.8)] lg:pl-0 lg:text-[calc(var(--dp)*64)]">
            <div
              aria-hidden
              data-ue-mascot
              data-anim-hide
              className="pointer-events-none absolute left-[0.02em] top-[0.888em] w-[0.93em] md:left-[0.42em] lg:left-[-0.53em]"
            >
              {/* Separate wrapper for the idle swing so it never fights the entrance tween. */}
              <div data-ue-swing className="origin-[82%_4%]">
                <Image src={art.mascot.src} alt="" width={art.mascot.width} height={art.mascot.height} sizes="120px" className="h-auto w-full" />
              </div>
            </div>
            <StoryHeading
              id={titleId}
              text={content.heading}
              lines={content.headingLines}
              shape={EVENTS_SHAPE}
              outlineGap={0.236}
              // Heavier hollow italic than the other section headlines, as in the reference.
              outlineClassName="font-extrabold max-md:block max-md:w-fit md:-mt-[0.21em]"
              className="relative text-[1em]"
            />
          </div>

          {/* ---------------- Description ---------------- */}
          <p
            data-ue-reveal
            data-anim-hide
            className="mt-10 max-w-[34rem] font-display text-[1.125rem] font-semibold leading-[1.3] tracking-[0.006em] text-[#474746] md:mt-8 md:pl-32 lg:absolute lg:pl-0 lg:left-[calc(50%+var(--dp)*-270)] lg:top-[calc(var(--dp)*174)] lg:mt-0 lg:w-[calc(var(--dp)*540)] min-[1380px]:left-[calc(50%+var(--dp)*-300)] min-[1380px]:w-[calc(var(--dp)*600)] lg:max-w-none lg:text-center lg:text-[max(14px,calc(var(--dp)*18))] lg:leading-[1.25]"
          >
            {content.description}
          </p>
        </div>

        {/* ---------------- View All Events (centred under the description) ---------------- */}
        <div className="container-frame relative z-20 mt-9 lg:static lg:mt-0 lg:px-0">
          {/* Positioning wrapper (CSS translate) kept separate from the animated element (GSAP transform). */}
          <div className="w-fit pl-1.5 lg:absolute lg:left-1/2 lg:top-[calc(var(--dp)*255)] lg:z-20 lg:-translate-x-1/2 lg:pl-0">
            <div data-ue-cta data-anim-hide>
              <ArrowCta cta={{ label: content.ctaLabel, href: content.ctaUrl }} frame="offset" press />
            </div>
          </div>
        </div>
        {/* ---------------- Tickets ---------------- */}
        {hasEvents ? (
          <EventPaperFloatAnimation
            events={content.events}
            label={art.label}
            pushpin={art.pushpin}
            className="container-frame mt-12 lg:mt-0 lg:max-w-none lg:px-0"
          />
        ) : (
          <p className="container-frame relative z-10 mt-12 font-display text-lg font-medium text-[#474746] lg:absolute lg:inset-x-0 lg:top-[calc(var(--dp)*385)] lg:mt-0 lg:text-center lg:text-[calc(var(--dp)*30)] lg:leading-tight">
            {content.emptyMessage}
          </p>
        )}

      </section>
    </div>
  );
}
