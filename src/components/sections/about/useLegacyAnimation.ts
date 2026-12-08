'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { ORGANIC_FRAME } from './legacy-artwork';

/** Heading rise settings from the About Us brief. */
const RISE = { duration: 0.7, stagger: 0.1, ease: 'power3.out' } as const;

/**
 * "A Legacy of Creative Minds" choreography. Everything plays once on entry
 * (the section opens the page, so it is usually already in view):
 *
 *  1. Headline: "A LEGACY OF" rises out of its mask, the hollow "CREATIVE"
 *     is wiped up on its own, the yellow block swings into place, "MINDS." rises.
 *  2. Photograph: the green frame settles in, the organic window grows open
 *     from its centre and the photo eases from 1.08 to 1 with a small lift.
 *  3. Paragraphs fade up 15px, one after another.
 *  4. Strip: the green background wipes in left to right, then the
 *     handwritten benefits arrive with a short stagger; contacts follow.
 *
 * Reduced motion: nothing is hidden or moved. If scripts never run, the
 * global `anim-fallback-reveal` keyframe shows the content.
 */
export function useLegacyAnimation(scope: RefObject<HTMLElement | null>) {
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
        const frame = q('[data-op-frame]');
        const clip = q('[data-op-clip]');
        const enter = q('[data-op-enter]');
        const rim = q('[data-op-rim]');
        const copy = q('[data-legacy-copy]');
        const strip = q('[data-legacy-strip]');
        const benefits = q('[data-legacy-benefit]');
        const contact = q('[data-legacy-contact], [data-legacy-phones]');
        const origin = `${ORGANIC_FRAME.centre.x} ${ORGANIC_FRAME.centre.y}`;

        /* ---- initial states ---- */
        gsap.set(rises, { y: 0, yPercent: 100, autoAlpha: 1 });
        gsap.set(word, { clipPath: 'inset(100% -10% -25% -10%)', yPercent: 30 });
        gsap.set(block, { rotate: -14, scale: 0.5, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(frame, { svgOrigin: origin, scale: 0.94, autoAlpha: 0 });
        gsap.set(clip, { svgOrigin: origin, scale: 0.2 });
        gsap.set(enter, { svgOrigin: origin, scale: 1.08, y: 14 });
        gsap.set(rim, { autoAlpha: 0 });
        gsap.set(copy, { y: 15, autoAlpha: 0 });
        gsap.set(strip, { clipPath: 'inset(0% 100% 0% 0%)', autoAlpha: 1 });
        gsap.set(benefits, { y: 10, autoAlpha: 0 });
        gsap.set(contact, { y: 15, autoAlpha: 0 });
        root.classList.add('is-anim-ready');

        /* ---- 1 + 2. Headline and photograph ---- */
        const intro = gsap.timeline({
          defaults: { ease: RISE.ease },
          delay: 0.2,
          scrollTrigger: { trigger: root, start: 'top 85%', once: true },
        });
        // rises[0] = "A LEGACY OF", rises[1] = "MINDS."
        intro
          .to(rises[0] ?? [], { yPercent: 0, duration: RISE.duration }, 0)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', yPercent: 0, duration: RISE.duration }, RISE.stagger)
          .to(block, { rotate: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.7)' }, RISE.stagger * 3)
          .to(rises.slice(1), { yPercent: 0, duration: RISE.duration, stagger: RISE.stagger }, RISE.stagger * 2)
          .to(frame, { scale: 1, autoAlpha: 1, duration: 0.9, ease: EASE.outSoft }, 0.1)
          .to(clip, { scale: 1, duration: 1.1, ease: 'power3.inOut' }, 0.25)
          .to(enter, { scale: 1, y: 0, duration: 1.4, ease: 'power2.out' }, 0.25)
          .to(rim, { autoAlpha: 1, duration: 0.6, ease: 'none' }, 0.9);

        /* ---- 3. Paragraphs ---- */
        gsap.to(copy, {
          y: 0,
          autoAlpha: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: EASE.outSoft,
          scrollTrigger: { trigger: copy[0], start: 'top 92%', once: true },
        });

        /* ---- 4. Strip, benefits, contacts ---- */
        gsap
          .timeline({ defaults: { ease: EASE.outSoft }, scrollTrigger: { trigger: strip[0], start: 'top 88%', once: true } })
          .to(strip, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power3.inOut' }, 0)
          .to(benefits, { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.12 }, 0.55)
          .to(contact, { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.1 }, 0.75);
      });

      mm.add(MEDIA.reduce, () => {
        root.classList.add('is-anim-ready');
      });

      return () => mm.revert();
    },
    { scope },
  );
}
