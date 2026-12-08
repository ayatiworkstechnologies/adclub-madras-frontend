'use client';

import { useCallback, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import type { LegendaryJourneySection } from '@/types/about';
import type { HeadingLine } from '@/types/homepage';
import { AboutHeading } from './AboutHeading';
import { dp, fs } from './design-units';
import { CREATIVE_HIGHLIGHT } from './legacy-artwork';
import { useHeadingReveal } from './useHeadingReveal';

/** Yellow block behind "EY" (artboard 910–1018 × 3887–4024), anchored to the 96px word. */
const JOURNEY_SHAPE: HighlightShape = { ...CREATIVE_HIGHLIGHT, right: -0.15, top: -0.32 };

/** Hollow + solid year numerals: 160px Barlow Condensed, as the Remarkable Journey year. */
const NUMERAL = 'font-display not-italic leading-none tracking-[-0.02em]';

/**
 * Legendary Journey (artboard 1440 × 683): headline and intro, a torn green
 * band carrying the big year, arrows either side, and year tabs below.
 * Changing year slides the old number down and out, drops the new one in from
 * above, and glides the green tab marker to the chosen year. Reduced motion
 * swaps instantly.
 */
export function LegendaryJourney({ content }: { content: LegendaryJourneySection }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const firstPaint = useRef(true);
  const markerPlaced = useRef(false);
  const [index, setIndex] = useState(0);
  const uid = useId();
  const filterId = `${uid.replace(/:/g, '')}-torn`;
  const titleId = `${content.sectionId}-title`;
  const panelId = `${content.sectionId}-panel`;
  const moments = content.moments;
  const moment = moments[index];

  const solidWord = content.heading.replace(new RegExp(content.highlightedWord, 'i'), '').trim().toUpperCase();
  const lines: HeadingLine[] = [{ segments: [{ text: solidWord }, { text: content.highlightedWord, emphasis: 'outline-highlight' }] }];

  useHeadingReveal(root);

  const reduced = () => typeof window !== 'undefined' && window.matchMedia(MEDIA.reduce).matches;

  /** Slide the current year down and out, then switch. */
  const goTo = useCallback((next: number) => {
    const target = (next + moments.length) % moments.length;
    if (target === index || busy.current) return;
    const el = stage.current;
    if (!el || reduced()) { setIndex(target); return; }
    busy.current = true;
    gsap.to(el.querySelectorAll('[data-lj-slide]'), {
      yPercent: 70, autoAlpha: 0, duration: 0.28, ease: 'power2.in', stagger: 0.04,
      onComplete: () => { setIndex(target); },
    });
  }, [index, moments.length]);

  // Drop the new year in from above (skipped on first paint).
  useGSAP(() => {
    const el = stage.current;
    if (!el) return;
    if (firstPaint.current) { firstPaint.current = false; return; }
    if (reduced()) { busy.current = false; return; }
    gsap.fromTo(el.querySelectorAll('[data-lj-slide]'),
      { yPercent: -70, autoAlpha: 0 },
      { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', stagger: 0.06, onComplete: () => { busy.current = false; } });
  }, { scope: stage, dependencies: [index] });

  // Glide the green marker behind the active tab (and keep it placed on resize).
  useLayoutEffect(() => {
    const wrap = tabsRef.current;
    const box = marker.current;
    if (!wrap || !box) return;
    const place = (animate: boolean) => {
      const tab = wrap.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index];
      if (!tab) return;
      const props = { x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight };
      if (animate && !reduced()) gsap.to(box, { ...props, duration: 0.45, ease: 'power3.inOut' });
      else gsap.set(box, props);
    };
    place(markerPlaced.current);
    markerPlaced.current = true;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [index]);

  const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: moments.length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = (keys[event.key] + moments.length) % moments.length;
    goTo(next);
    tabsRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <section ref={root} id={content.sectionId} data-anim-scope aria-labelledby={titleId} className="relative scroll-mt-32 overflow-x-clip pb-10 outline-none sm:pb-12 lg:min-h-[calc(var(--dp)*683)] lg:pb-[calc(var(--dp)*31.5)]">
      {/* Headline + intro: 321 tall at 1440 */}
      <div className="about-frame relative flex flex-col items-center gap-4 pb-8 pt-8 sm:gap-5 sm:pb-10 sm:pt-14 lg:block lg:h-[calc(var(--dp)*321)] lg:p-0">
        <AboutHeading
          id={titleId}
          text={content.heading}
          lines={lines}
          shape={JOURNEY_SHAPE}
          stackBelow="md"
          className="text-center max-md:[&>span]:flex max-md:[&>span]:flex-col max-md:[&>span]:items-center lg:absolute lg:left-[calc(50%+var(--dp)*2)] lg:top-[calc(var(--dp)*82)] lg:-translate-x-1/2"
        />
        <p
          data-heading-extra
          data-anim-hide
          className="max-w-[56rem] text-center font-display font-medium leading-[1.2] text-[#333] lg:absolute lg:left-[calc(50%-var(--dp)*17)] lg:top-[calc(var(--dp)*196)] lg:w-[calc(var(--dp)*900)] lg:max-w-none lg:-translate-x-1/2"
          style={{ fontSize: fs(20, 17) }}
        >
          {content.intro}
        </p>
      </div>

      {/* Torn green band */}
      <div className="relative" style={{ height: `max(150px, ${dp(167)})` }}>
        <svg aria-hidden className="absolute inset-x-0 -top-3 h-[calc(100%+24px)] w-full overflow-visible">
          <defs>
            {/* Figma "texture" effect: fractal noise displacing the edges (scale 9.6). */}
            <filter id={filterId} x="-2%" y="-20%" width="104%" height="140%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.0413" numOctaves={3} seed={8603} />
              <feDisplacementMap in="SourceGraphic" scale="9.6" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <rect x="-3%" y="12" width="106%" style={{ height: 'calc(100% - 24px)' }} fill="var(--green)" filter={`url(#${filterId})`} />
        </svg>

        <Image
          src="/images/about/legendary/mascot-sticker.png"
          alt=""
          width={240}
          height={266}
          className="pointer-events-none absolute z-10 max-lg:hidden"
          style={{ left: `calc(50% + ${dp(471)})`, top: dp(-42.4), width: dp(67.9), height: 'auto' }}
        />

        <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous year" className="absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full border-[0.6px] border-ivory text-ivory transition-colors hover:bg-ivory hover:text-green max-lg:left-3 sm:size-11 lg:left-[calc(50%-var(--dp)*428.3)] lg:mt-[calc(var(--dp)*-3.8)]">
          <ArrowLeft size={27} strokeWidth={2} absoluteStrokeWidth />
        </button>
        <button type="button" onClick={() => goTo(index + 1)} aria-label="Next year" className="absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-ink text-yellow transition-colors hover:bg-yellow hover:text-ink max-lg:right-3 sm:size-11 lg:left-[calc(50%+var(--dp)*383.6)] lg:mt-[calc(var(--dp)*-3.8)]">
          <ArrowRight size={27} strokeWidth={2} absoluteStrokeWidth />
        </button>

        {/* Year + caption (clipped so the numbers slide inside the band) */}
        <div ref={stage} id={panelId} role="tabpanel" aria-labelledby={`${panelId}-tab-${index}`} className="absolute inset-0 overflow-hidden">
          <div className="flex h-full items-end justify-center pb-[max(22px,calc(var(--dp)*32.7))] lg:pr-[calc(var(--dp)*24)]">
            <p className="flex flex-wrap items-baseline justify-center">
              <span className="sr-only">{`${moment.label}${moment.caption ? ` – ${moment.caption}` : ''}`}</span>
              <span aria-hidden data-lj-slide className={`${NUMERAL} font-normal text-transparent [-webkit-text-stroke:max(1.2px,calc(var(--dp)*2))_var(--ivory)]`} style={{ fontSize: `max(96px, ${dp(160)})`, lineHeight: 0.72 }}>
                {moment.outline}
              </span>
              <span aria-hidden data-lj-slide className={`${NUMERAL} font-semibold text-yellow`} style={{ fontSize: `max(96px, ${dp(160)})`, lineHeight: 0.72 }}>
                {moment.solid}
              </span>
              {moment.caption && (
                <span aria-hidden data-lj-slide className="ml-[0.2em] font-display font-medium leading-none text-ivory max-sm:ml-0 max-sm:mt-2 max-sm:w-full max-sm:text-center" style={{ fontSize: fs(31, 22) }}>
                  - {moment.caption}.
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Story + year tabs */}
      <div className="about-frame flex flex-col items-center">
        <p key={moment.id} className="max-w-[40rem] text-center font-display font-medium leading-[1.2] text-[#333] motion-safe:animate-[lj-fade_.5s_ease-out] lg:max-w-[calc(var(--dp)*660)]" style={{ fontSize: fs(20, 17), marginTop: fs(3, 3), minHeight: '3.6em' }}>
          {moment.description}
        </p>

        <div ref={tabsRef} role="tablist" aria-label="Journey years" onKeyDown={onTabKey} className="relative isolate grid grid-cols-3 gap-2.5 sm:flex sm:flex-wrap sm:justify-center sm:gap-[max(12px,calc(var(--dp)*25))]" style={{ marginTop: fs(41.5, 24) }}>
          <span ref={marker} aria-hidden className="absolute left-0 top-0 -z-10 bg-[#168961]" />
          {moments.map((item, i) => {
            const active = i === index;
            return (
              <button
                key={item.id}
                id={`${panelId}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={panelId}
                tabIndex={active ? 0 : -1}
                onClick={() => goTo(i)}
                className={`border border-black font-display font-medium leading-none transition-colors duration-300 ${active ? 'text-ivory' : 'text-ink hover:bg-yellow/60'}`}
                style={{ fontSize: fs(18, 15), height: fs(39, 36), paddingInline: fs(i === moments.length - 1 ? 14.5 : 10.5, 10) }}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
