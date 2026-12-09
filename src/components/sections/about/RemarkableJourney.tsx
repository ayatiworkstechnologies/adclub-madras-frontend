'use client';

import { useId, useMemo, useRef, type CSSProperties } from 'react';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import type { JourneySection } from '@/types/about';
import { AboutHeading } from './AboutHeading';
import { HistorySlider, type ScrollPin } from './HistorySlider';
import { GROWN_STRONGER as GS, JOURNEY_HEIGHT, REMARKABLE_HIGHLIGHT, TORN_YELLOW as TY } from './journey-artwork';
import { useJourneyAnimation } from './useJourneyAnimation';

/** Yellow block behind "REMARKABLE", anchored to the word's right/top edges (em of the 96px word). */
const REMARKABLE_SHAPE: HighlightShape = { ...REMARKABLE_HIGHLIGHT, right: -0.31, top: -0.3 };

const dp = (value: number) => `calc(var(--dp) * ${value})`;

/** Scroll distance per milestone while the timeline is pinned (viewport heights). */
const STEP_VH = { desktop: 55, mobile: 50 } as const;

/**
 * "A REMARKABLE JOURNEY" — second About Us section.
 *
 * Desktop (>=1024px) follows the 1440 artboard (section height 553): headline
 * top-left with the intro beside "JOURNEY", the milestone timeline below it,
 * the hollow "GROWN STRONGER." on the right and torn yellow paper at the left
 * page edge. Below 1024px: headline, intro, timeline, then "GROWN STRONGER."
 * right-aligned underneath.
 *
 * Scroll-through timeline: on desktop the whole section stays pinned (CSS
 * sticky) while scrolling steps through the milestones one by one, then the
 * page continues to Past Presidents. Below 1024px only the timeline pins.
 * The heading / GROWN STRONGER reveals are independent of the milestones.
 */
export function RemarkableJourney({ content }: { content: JourneySection }) {
  const ref = useRef<HTMLElement>(null);
  useJourneyAnimation(ref);
  const titleId = `${content.sectionId}-title`;
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, '');
  const steps = content.milestones.length > 1 ? content.milestones.length : 0;

  const desktopTrack = useRef<HTMLDivElement>(null);
  const mobileTrack = useRef<HTMLDivElement>(null);
  const mobilePin = useRef<HTMLDivElement>(null);
  const desktopPin = useMemo<ScrollPin>(() => ({ track: desktopTrack, pin: ref }), []);
  const mobilePinConfig = useMemo<ScrollPin>(() => ({ track: mobileTrack, pin: mobilePin }), []);

  return (
    // Desktop scroll track: the sticky section plus the distance used to step through the milestones.
    <div ref={desktopTrack} className="relative">
      <section
        ref={ref}
        id={content.sectionId}
        data-anim-scope
        aria-labelledby={titleId}
        className="relative isolate scroll-mt-32 overflow-x-clip outline-none focus-visible:shadow-none lg:sticky lg:top-0 lg:flex lg:h-svh lg:min-h-[calc(var(--dp)*553+4rem)] lg:flex-col lg:justify-center lg:pt-16 lg:bg-[url(/textures/paper-sheet.webp)] lg:bg-[length:100%_auto] lg:bg-top"
      >
        {/* Full-width content box, centred in the pinned screen on desktop. */}
        <div className="relative w-full">
        {/* ---------------- Torn yellow paper at the page edge ---------------- */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-(--ty-x) top-(--ty-y) -z-10 w-(--ty-w)"
          style={{ '--ty-x': dp(-TY.inset), '--ty-y': dp(TY.y), '--ty-w': dp(TY.width) } as CSSProperties}
        >
          <svg data-journey-torn data-anim-hide viewBox={TY.viewBox} focusable="false" className="block h-auto w-full overflow-visible">
            <defs>
              <filter id={`${uid}-torn`} x="-20%" y="-5%" width="140%" height="110%" colorInterpolationFilters="sRGB">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency={TY.filter.baseFrequency}
                  numOctaves={TY.filter.numOctaves}
                  seed={TY.filter.seed}
                />
                <feDisplacementMap in="SourceGraphic" scale={TY.filter.scale} xChannelSelector="R" yChannelSelector="G" />
              </filter>
            </defs>
            <path d={TY.d} fill="var(--yellow)" filter={`url(#${uid}-torn)`} />
          </svg>
        </div>

        <div className="about-frame relative pb-16 pt-10 sm:pt-14 lg:min-h-(--jh) lg:pb-[calc(var(--dp)*60)] lg:pt-0"
          style={{ '--jh': dp(JOURNEY_HEIGHT) } as CSSProperties}>
          {/* Positioning box for the desktop composition (inside the 80px gutters). */}
          <div className="relative flow-root">
          {/* ---------------- Headline + intro ---------------- */}
          <AboutHeading
            id={titleId}
            text={content.heading}
            lines={content.headingLines}
            shape={REMARKABLE_SHAPE}
            stackBelow="md"
            outlineClassName="md:ml-[0.1em]!"
            className="lg:absolute lg:left-[calc(var(--dp)*10.25)] lg:top-[calc(var(--dp)*50)]"
          />
          <p
            data-journey-intro
            data-anim-hide
            className="mt-6 max-w-[40rem] font-display text-[1.125rem] font-medium leading-[1.3] text-[#333] sm:text-[1.1875rem] lg:absolute lg:left-[calc(var(--dp)*234.66)] lg:top-[calc(var(--dp)*135)] lg:mt-0 lg:w-[calc(var(--dp)*1045)] lg:max-w-none lg:text-[max(15px,calc(var(--dp)*20))] lg:leading-[1.2]"
          >
            {content.intro}
          </p>

          {/* ---------------- Scroll-through milestone timeline ---------------- */}
          <div ref={mobileTrack} className="mt-10 lg:mt-[calc(var(--dp)*285)]">
            {/* Below 1024px the timeline pins as a full screen of its own paper, so nothing moves behind it. */}
          <div
            ref={mobilePin}
            className="max-lg:sticky max-lg:top-0 max-lg:-mx-[clamp(20px,5.556vw,80px)] max-lg:flex max-lg:h-svh max-lg:items-center max-lg:px-[clamp(20px,5.556vw,80px)] max-lg:pt-16 max-lg:bg-[url(/textures/paper-sheet.webp)] max-lg:bg-[length:100%_auto] max-lg:bg-top"
          >
              <HistorySlider
                milestones={content.milestones}
                desktop={desktopPin}
                mobile={mobilePinConfig}
                className="w-full lg:relative lg:left-[calc(var(--dp)*-2.5)] lg:w-[calc(var(--dp)*790)]"
              />
            </div>
            {/* Mobile scroll distance for stepping through the milestones. */}
            <div aria-hidden className="lg:hidden" style={{ height: `${steps * STEP_VH.mobile}svh` }} />
          </div>

          {/* ---------------- GROWN STRONGER. ---------------- */}
          <div
            data-journey-statement
            className="ml-auto mt-12 w-[min(78%,24rem)] sm:mt-14 lg:absolute lg:left-(--gs-x) lg:top-(--gs-y) lg:mt-0 lg:w-(--gs-w) lg:max-w-none"
            style={{ '--gs-x': dp(GS.x - 80), '--gs-y': dp(GS.y), '--gs-w': dp(GS.width) } as CSSProperties}
          >
            <p className="sr-only">{content.statement}</p>
            <svg aria-hidden viewBox={GS.viewBox} focusable="false" className="block h-auto w-full overflow-visible">
              <defs>
                <clipPath id={`${uid}-grown-glyphs`}>
                  <path d={GS.grown} />
                </clipPath>
                {/* Line masks for the rise: one band per word. */}
                <clipPath id={`${uid}-line-1`}>
                  <rect x={GS.x - 10} y={GS.y - 10} width={GS.width + 20} height={110} />
                </clipPath>
                <clipPath id={`${uid}-line-2`}>
                  <rect x={GS.x - 10} y={GS.y + 134} width={GS.width + 20} height={110} />
                </clipPath>
              </defs>
              <g clipPath={`url(#${uid}-line-1)`}>
                <g data-journey-word>
                  <g clipPath={`url(#${uid}-grown-glyphs)`}>
                    <path data-journey-paint d={GS.paint} fill="var(--ink)" />
                  </g>
                  <path d={GS.grown} fill="none" stroke="var(--ink)" strokeWidth={1.6} />
                </g>
              </g>
              <g clipPath={`url(#${uid}-line-2)`}>
                <g data-journey-word>
                  <path d={GS.stronger} fill="none" stroke="var(--ink)" strokeWidth={1.6} />
                </g>
              </g>
            </svg>
          </div>
          </div>
        </div>
        </div>
      </section>
      {/* Desktop scroll distance for stepping through the milestones while the section is pinned. */}
      <div aria-hidden className="hidden lg:block" style={{ height: `${steps * STEP_VH.desktop}svh` }} />
    </div>
  );
}
