'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { LINE_MASK } from './useAdvertisingDnaAnimation';

/**
 * "Grow with the Advertising Industry" editorial entrance (plays on enter,
 * reverses when scrolled back above):
 *
 *   1. "GROW WITH" rises out of its line mask.
 *   2. "THE ADVERTISING" rises; "ADVERTISING" is wiped in on its own and the
 *      yellow block turns into place (no overshoot).
 *   3. "INDUSTRY." rises.
 *   4. The green strip is unmasked left to right (rough edges untouched) and
 *      the checker tapes fade in column by column.
 *   5. Description and CTA rise in early, before the collage finishes.
 *
 * Below 1024px the strip sits behind the collage further down the page, so it
 * gets its own trigger. Scroll-linked extras (scrubbed): the tapes drift
 * sideways and the strip drifts slightly. The photographs are driven by
 * <ProgrammeCollageAnimation />. Reduced motion: nothing is hidden or moved.
 */
export function useIndustryGrowthAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ motion: MEDIA.motion, desktop: MEDIA.desktop, tablet: '(min-width: 768px)' }, (ctx) => {
        const { motion, desktop, tablet } = ctx.conditions as Record<string, boolean>;
        if (!motion) {
          root.classList.add('is-anim-ready');
          return;
        }
        const k = desktop ? 1 : tablet ? 0.7 : 0.5;
        // Only the strip that is displayed at this breakpoint.
        const band = q(desktop ? '[data-ig-band="desktop"]' : '[data-ig-band="compact"]');
        const strip = band.map((el) => el.querySelector('[data-ig-strip]')).filter(Boolean) as Element[];
        const tapes = band.flatMap((el) => Array.from(el.querySelectorAll('[data-ig-tape]')));
        const tapeLayer = band.map((el) => el.querySelector('[data-ig-tapes]')).filter(Boolean) as Element[];

        const masks = q('[data-story-mask]');
        const lines = q('[data-story-line]');
        const word = q('[data-outline-word]');
        const block = q('[data-outline-highlight]');
        const copy = q('[data-ig-reveal]');

        gsap.set(masks, { clipPath: LINE_MASK });
        gsap.set(lines, { y: 0, yPercent: 112, autoAlpha: 0 });
        gsap.set(word, { clipPath: 'inset(-25% 100% -25% -10%)', skewX: -8 });
        gsap.set(block, { rotate: -16, scale: 0.8, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(strip, { clipPath: 'inset(-6% 100% -6% 0%)' });
        gsap.set(tapes, { autoAlpha: 0, x: -24 * k });
        gsap.set(copy, { y: 26, autoAlpha: 0 });
        root.classList.add('is-anim-ready');

        const enter = (trigger: Element) =>
          gsap.timeline({
            defaults: { ease: EASE.outSoft },
            scrollTrigger: { trigger, start: desktop ? 'top 72%' : 'top 82%', toggleActions: 'play none none reverse' },
          });
        const head = enter(root);
        head
          .to(lines, { yPercent: 0, autoAlpha: 1, duration: 1, stagger: 0.16, ease: EASE.out }, 0)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', skewX: 0, duration: 0.95, ease: EASE.inOut }, 0.3)
          .to(block, { rotate: 0, scale: 1, autoAlpha: 1, duration: 0.85, ease: 'power3.out' }, 0.62)
          .set(masks, { clipPath: 'none' }, 1.4)
          .to(copy, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12 }, 0.45);

        const bandTl = desktop ? head : enter(band[0]?.parentElement ?? root);
        const at = desktop ? 0.2 : 0;
        bandTl
          .to(strip, { clipPath: 'inset(-6% 0% -6% 0%)', duration: 1.4, ease: EASE.inOut }, at)
          .to(tapes, { autoAlpha: 1, x: 0, duration: 0.7, stagger: 0.08 }, at + 0.55);

        // Restrained depth: tapes drift sideways, the strip barely moves.
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: band[0] ?? root, start: 'top bottom', end: 'bottom top', scrub: desktop ? 0.8 : true, invalidateOnRefresh: true },
          })
          .fromTo(tapeLayer, { x: -22 * k }, { x: 22 * k }, 0)
          .fromTo(band, { y: 12 * k }, { y: -12 * k }, 0);
      });

      return () => mm.revert();
    },
    { scope },
  );
}
