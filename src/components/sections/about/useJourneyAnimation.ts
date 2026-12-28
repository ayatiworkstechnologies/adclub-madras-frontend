'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, ScrollTrigger, gsap, useGSAP } from '@/components/animations/gsap';

/**
 * "A Remarkable Journey" scroll reveals (play once on entry). The milestone
 * timeline is animated by <HistorySlider /> and is deliberately untouched here.
 *
 *  1. Headline: "A" and "JOURNEY" rise out of their masks, "REMARKABLE" is
 *     wiped up on its own and its yellow block swings in; the intro fades up.
 *  2. Torn yellow paper slides in from the page edge.
 *  3. "GROWN" then "STRONGER." rise out of their line masks; the ink swash
 *     inside "GRO" starts as a short stroke and fills in step with the
 *     milestones as the timeline is scrolled (the club "grows stronger").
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

        gsap.set(rises, { y: 0, yPercent: 100, autoAlpha: 1 });
        gsap.set(word, { clipPath: 'inset(100% -10% -25% -10%)', yPercent: 30 });
        gsap.set(block, { rotate: -14, scale: 0.5, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(intro, { y: 15, autoAlpha: 0 });
        gsap.set(torn, { xPercent: -70, autoAlpha: 1 });
        root.classList.add('is-anim-ready');

        // rises[0] = "A", rises[1] = "JOURNEY"
        gsap
          .timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: root, start: 'top 75%', toggleActions: 'play none none none' } })
          .to(torn, { xPercent: 0, duration: 1.1, ease: EASE.outSoft }, 0)
          .to(rises[0] ?? [], { yPercent: 0, duration: 0.7 }, 0)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', yPercent: 0, duration: 0.7 }, 0.1)
          .to(block, { rotate: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.7)' }, 0.3)
          .to(rises.slice(1), { yPercent: 0, duration: 0.7 }, 0.2)
          .to(intro, { y: 0, autoAlpha: 1, duration: 0.7 }, 0.45);

        // The scroll-linked statement belongs to the pinned desktop layout.
        // On mobile it remains visible rather than relying on a trigger that can be skipped.
        mm.add(MEDIA.desktop, () => {
          // y: 0 clears an offset left by an earlier run (after moving between pages inside the
          // site), which would otherwise keep the words below their masks once they have risen.
          gsap.set(words, { y: 0, yPercent: 105 });
          gsap.set(paint, { scaleX: 0, transformOrigin: '0% 50%' });
          let introDone = false;
          let progress = 0;
          const grow = gsap.quickTo(paint, 'scaleX', { duration: 0.5, ease: 'power2.out' });
          const statement = gsap
            .timeline({
              defaults: { ease: 'power3.out' },
              scrollTrigger: { trigger: root, start: 'top 75%', toggleActions: 'play none none none' },
              onComplete: () => {
                introDone = true;
                grow(Math.max(0.18, progress));
              },
            })
            .to(words, { yPercent: 0, duration: 0.9, stagger: 0.15 }, 0.2)
            .to(paint, { scaleX: 0.18, duration: 0.6, ease: 'power2.inOut' }, 0.9);

          // Then it keeps "growing" with the desktop timeline.
          const track = root.parentElement;
          const st = track
            ? ScrollTrigger.create({
                trigger: track,
                start: 'top top',
                end: 'bottom bottom',
                onUpdate: (self) => {
                  progress = self.progress;
                  if (introDone) grow(Math.max(0.18, progress));
                },
              })
            : null;
          return () => {
            statement.scrollTrigger?.kill();
            statement.kill();
            st?.kill();
          };
        });
      });

      mm.add(MEDIA.reduce, () => {
        root.classList.add('is-anim-ready');
      });

      return () => mm.revert();
    },
    { scope },
  );
}
