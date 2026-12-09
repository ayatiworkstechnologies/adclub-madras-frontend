'use client';

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { MEDIA, ScrollTrigger, gsap } from '@/components/animations/gsap';
import { cn } from '@/lib/utils/cn';
import type { HistoricalMilestone } from '@/types/about';

/** Slide transition settings. Animation config only; content comes from the CMS milestones. */
export const HISTORY_SLIDER = {
  transition: 0.8,
  ease: 'power3.inOut',
} as const;

/**
 * Where the timeline is pinned while it is scrolled through.
 * `track` is the tall element whose scroll distance steps through the
 * milestones; `pin` is the `position: sticky` element that stays on screen.
 */
export interface ScrollPin {
  track: RefObject<HTMLElement | null>;
  pin: RefObject<HTMLElement | null>;
}

/** Oversized outlined century digits ("19", "20"). */
const BIG_DIGITS =
  'block font-display text-[7.5rem] font-normal not-italic leading-[0.78] tracking-[-0.02em] text-transparent [-webkit-text-stroke:1.5px_var(--ink)] sm:text-[9rem] lg:text-[calc(var(--dp)*160)] lg:[-webkit-text-stroke:max(1.2px,calc(var(--dp)*1.6))_var(--ink)]';

/**
 * Historical timeline. The oversized outlined century digits ("19") stay
 * still on the left; only the solid last two digits and the description
 * change, sliding in from the right one milestone at a time. When the
 * century itself changes (1998 -> 2006) the outlined digits are wiped over.
 *
 * Scroll-driven: the timeline is pinned (CSS sticky, so it works inside the
 * page's container-query wrapper) and each stretch of scrolling brings in the
 * next milestone; scrolling back reverses it. After the last milestone the
 * page carries on. It is used for the pinned desktop timeline; smaller screens
 * can supply a separate pin configuration when needed.
 *
 * All slides share one grid cell, so the height always fits the longest
 * milestone. Inactive slides are hidden from assistive tech (`inert`), and
 * each slide carries its full year for screen readers. Reduced motion:
 * milestones still step with the scroll, but swap without sliding.
 */
export function HistorySlider({
  milestones,
  desktop,
  mobile,
  className,
}: {
  milestones: HistoricalMilestone[];
  desktop: ScrollPin;
  mobile?: ScrollPin;
  className?: string;
}) {
  const count = milestones.length;
  const multiple = count > 1;
  const centuries = Array.from(new Set(milestones.map((m) => m.year.slice(0, 2))));

  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const centuryRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const transitionRef = useRef<gsap.core.Timeline | null>(null);
  const prevIndexRef = useRef(0);
  const directionRef = useRef<1 | -1>(1);

  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);
  const century = milestones[index]?.year.slice(0, 2) ?? '';

  useEffect(() => {
    const mq = window.matchMedia(MEDIA.reduce);
    const onMotion = () => setReduced(mq.matches);
    onMotion();
    mq.addEventListener('change', onMotion);
    return () => mq.removeEventListener('change', onMotion);
  }, []);

  /* ---- Scroll position -> milestone (one ScrollTrigger, rebuilt per breakpoint) ---- */
  useEffect(() => {
    if (!multiple) return;
    const mm = gsap.matchMedia();
    // Both conditions are listed so the callback runs (and rebuilds) on either side of 1024px.
    mm.add({ desktop: MEDIA.desktop, mobile: '(max-width: 1023.98px)' }, (ctx) => {
      const config = ctx.conditions?.desktop ? desktop : mobile;
      if (!config) return;
      const { track, pin } = config;
      const trackEl = track.current;
      const pinEl = pin.current;
      if (!trackEl || !pinEl) return;
      // The sticky element starts sticking when the track's top reaches its `top` offset,
      // and stops when the track's bottom reaches the sticky element's bottom.
      const stickyTop = () => parseFloat(getComputedStyle(pinEl).top) || 0;
      const st = ScrollTrigger.create({
        trigger: trackEl,
        start: () => `top ${stickyTop()}px`,
        end: () => `bottom ${stickyTop() + pinEl.offsetHeight}px`,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          // Equal share of the pinned scroll per milestone, so the last one also gets its full hold.
          const next = Math.min(count - 1, Math.max(0, Math.floor(self.progress * count)));
          setIndex((current) => {
            if (current !== next) directionRef.current = next > current ? 1 : -1;
            return next;
          });
        },
      });
      return () => st.kill();
    });
    return () => mm.revert();
  }, [count, multiple, desktop, mobile]);

  /* ---- Slide transition (one at a time; a new one finishes the old one first) ---- */
  useLayoutEffect(() => {
    const from = prevIndexRef.current;
    prevIndexRef.current = index;
    if (from === index) return;

    transitionRef.current?.progress(1).kill();
    const outgoing = slideRefs.current[from];
    const incoming = slideRefs.current[index];
    if (!outgoing || !incoming || reduced) return; // Reduced motion: React's classes swap the slides.

    const dir = directionRef.current;
    const q = gsap.utils.selector(incoming);
    const fromCentury = milestones[from].year.slice(0, 2);
    const toCentury = milestones[index].year.slice(0, 2);
    const oldBig = centuryRefs.current[fromCentury];
    const newBig = centuryRefs.current[toCentury];

    const tl = gsap.timeline({
      defaults: { duration: HISTORY_SLIDER.transition, ease: HISTORY_SLIDER.ease },
      onComplete: () => {
        gsap.set([outgoing, incoming], { clearProps: 'transform,opacity,visibility' });
        gsap.set(q('[data-hs-digit], [data-hs-copy]'), { clearProps: 'all' });
        if (oldBig && newBig && oldBig !== newBig) gsap.set([oldBig, newBig], { clearProps: 'all' });
      },
    });
    // Keep the outgoing slide painted (its class is already `invisible`) while it leaves.
    tl.set(outgoing, { autoAlpha: 1 }, 0)
      .fromTo(outgoing, { xPercent: 0, opacity: 1 }, { xPercent: -100 * dir, opacity: 0.35 }, 0)
      .set(outgoing, { autoAlpha: 0 })
      .fromTo(incoming, { xPercent: 100 * dir, autoAlpha: 1 }, { xPercent: 0 }, 0)
      .fromTo(q('[data-hs-digit]'), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out' }, 0.35)
      .fromTo(q('[data-hs-copy]'), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' }, 0.45);

    // The outlined century only animates when it actually changes ("19" -> "20").
    if (oldBig && newBig && oldBig !== newBig) {
      tl.set(oldBig, { autoAlpha: 1 }, 0)
        .to(oldBig, { autoAlpha: 0, duration: 0.4, ease: 'power2.out' }, 0)
        .fromTo(
          newBig,
          { autoAlpha: 1, clipPath: dir > 0 ? 'inset(-10% 100% -10% -6%)' : 'inset(-10% -6% -10% 100%)' },
          { clipPath: 'inset(-10% -6% -10% -6%)', duration: 0.9, ease: 'power3.out' },
          0.2,
        );
    }
    transitionRef.current = tl;
  }, [index, reduced, milestones]);

  useEffect(() => () => void transitionRef.current?.kill(), []);

  if (!count) return null;

  return (
    <div role="region" aria-label="Milestones of the Advertising Club Madras" className={cn('relative flex items-start', className)}>
      {/* Static outlined century; the inactive one sits on top of it, hidden, so the column keeps the active width. */}
      <span aria-hidden className="relative shrink-0 pt-1 lg:pt-[calc(var(--dp)*4)]">
        {centuries.map((c) => (
          <span
            key={c}
            ref={(el) => {
              centuryRefs.current[c] = el;
            }}
            className={cn(BIG_DIGITS, c !== century && 'invisible absolute left-0 top-1 lg:top-[calc(var(--dp)*4)]')}
          >
            {c}
          </span>
        ))}
      </span>

      {/* Fixed viewport: only the last two digits and the description slide. */}
      <div className="relative ml-1 min-w-0 flex-1 overflow-hidden pb-2 pt-1 lg:ml-[calc(var(--dp)*5)] lg:pb-[calc(var(--dp)*8)] lg:pt-[calc(var(--dp)*11)]">
        <div className="grid" aria-live="polite">
          {milestones.map((milestone, i) => {
            const active = i === index;
            return (
              <div
                key={milestone.id}
                ref={(el) => {
                  slideRefs.current[i] = el;
                }}
                id={milestone.id}
                role="group"
                aria-label={milestone.year}
                aria-hidden={!active || undefined}
                inert={!active || undefined}
                className={cn('[grid-area:1/1]', !active && 'invisible')}
              >
                <h3 className="sr-only">{milestone.year}</h3>
                <span
                  aria-hidden
                  className="flex font-display text-[2.3rem] font-semibold not-italic leading-[0.78] tracking-[0.01em] text-ink lg:text-[calc(var(--dp)*42)]"
                >
                  {milestone.year
                    .slice(2)
                    .split('')
                    .map((digit, d) => (
                      <span key={d} data-hs-digit className="inline-block">
                        {digit}
                      </span>
                    ))}
                </span>
                <p
                  data-hs-copy
                  className="mt-3 max-w-[35rem] font-display text-[1.0625rem] font-medium leading-[1.3] text-[#333] sm:text-[1.125rem] lg:mt-[calc(var(--dp)*13)] lg:max-w-[calc(var(--dp)*560)] lg:text-[max(15px,calc(var(--dp)*20))] lg:leading-[1.2]"
                >
                  {milestone.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
