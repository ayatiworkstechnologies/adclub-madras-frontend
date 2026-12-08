'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';

/**
 * "A Remarkable Journey" scroll reveals (play once on entry). The milestone
 * timeline is animated by <HistorySlider /> and is deliberately untouched here.
 *
 *  1. Headline: "A" and "JOURNEY" rise out of their masks, "REMARKABLE" is
 *     wiped up on its own and its yellow block swings in; the intro fades up.
 *  2. Torn yellow paper slides in from the page edge.
 *  3. "GROWN" then "STRONGER." rise out of their line masks; the ink swash
 *     inside "GRO" is brushed in left to right afterwards.
 *
 * Reduced motion: nothing is hidden or moved.
 */
export function useJourneyAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motion, () => {
        const rises = q('[data-about-rise]');
        const word = q('[data-outline-word]');
        const block = q('[data-outline-highlight]');
        const intro = q('[data-journey-intro]');
        const torn = q('[data-journey-torn]');
        const words = q('[data-journey-word]');
        const paint = q('[data-journey-paint]');
        const statement = q('[data-journey-statement]')[0];

        gsap.set(rises, { y: 0, yPercent: 100, autoAlpha: 1 });
        gsap.set(word, { clipPath: 'inset(100% -10% -25% -10%)', yPercent: 30 });
        gsap.set(block, { rotate: -14, scale: 0.5, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(intro, { y: 15, autoAlpha: 0 });
        gsap.set(torn, { xPercent: -70, autoAlpha: 1 });
        gsap.set(words, { yPercent: 105 });
        gsap.set(paint, { scaleX: 0, transformOrigin: '0% 50%' });
        root.classList.add('is-anim-ready');

        // rises[0] = "A", rises[1] = "JOURNEY"
        gsap
          .timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: root, start: 'top 75%', once: true } })
          .to(torn, { xPercent: 0, duration: 1.1, ease: EASE.outSoft }, 0)
          .to(rises[0] ?? [], { yPercent: 0, duration: 0.7 }, 0)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', yPercent: 0, duration: 0.7 }, 0.1)
          .to(block, { rotate: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.7)' }, 0.3)
          .to(rises.slice(1), { yPercent: 0, duration: 0.7 }, 0.2)
          .to(intro, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.45);

        gsap
          .timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: statement, start: 'top 85%', once: true } })
          .to(words, { yPercent: 0, duration: 0.9, stagger: 0.15 }, 0)
          .to(paint, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0.7);
      });

      mm.add(MEDIA.reduce, () => {
        root.classList.add('is-anim-ready');
      });

      return () => mm.revert();
    },
    { scope },
  );
}
