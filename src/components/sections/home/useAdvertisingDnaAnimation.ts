'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';

/** Line mask used while headline lines rise; removed afterwards so the yellow block is never cropped. */
export const LINE_MASK = 'inset(-0.9em -0.6em -0.14em -0.3em)';

/**
 * Advertising DNA choreography (one ScrollTrigger timeline, reversible):
 *
 *  1. The framed photograph is wiped in left-to-right while the photo inside
 *     settles from 1.08 to 1.
 *  2. The archival polaroid drops in with a small counter-rotation.
 *  3. "ADVERTISING" rises out of its mask, "DNA." is wiped in on its own and
 *     the yellow block swings into place behind it.
 *  4. Copy rises in, the dotted arrow draws itself, the handwritten caption
 *     appears word by word and the megaphone mascot hops in.
 *
 * Scroll-linked extras: light parallax on the yellow paper and the mascot.
 * Reduced motion: nothing is hidden or moved.
 */
export function useAdvertisingDnaAnimation(scope: RefObject<HTMLElement | null>) {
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
        const k = desktop ? 1 : tablet ? 0.7 : 0.45;

        const photo = q('[data-dna-photo]');
        const photoImg = q('[data-dna-photo-img]');
        const polaroid = q('[data-dna-polaroid]');
        const masks = q('[data-story-mask]');
        const lines = q('[data-story-line]');
        const word = q('[data-outline-word]');
        const block = q('[data-outline-highlight]');
        const copy = q('[data-dna-reveal]');
        const arrow = Array.from(root.querySelectorAll<SVGPathElement>('[data-dna-arrow-reveal]'));
        const words = q('[data-dna-word]');
        const mascot = q('[data-dna-mascot]');

        /* ---- initial states ---- */
        gsap.set(photo, { clipPath: 'inset(0% 100% 0% 0%)', autoAlpha: 1 });
        gsap.set(photoImg, { scale: 1.08, transformOrigin: '50% 50%' });
        gsap.set(polaroid, { y: 46 * k, rotate: -9, autoAlpha: 0, transformOrigin: '30% 0%' });
        gsap.set(masks, { clipPath: LINE_MASK });
        gsap.set(lines, { y: 0, yPercent: 112, rotate: 1.5, autoAlpha: 1 });
        gsap.set(word, { clipPath: 'inset(-25% 100% -25% -10%)', skewX: -8 });
        gsap.set(block, { rotate: -16, scale: 0.45, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(copy, { y: 28, autoAlpha: 0 });
        if (arrow.length) {
          const len = arrow[0].getTotalLength();
          gsap.set(arrow, { strokeDasharray: len, strokeDashoffset: len });
        }
        gsap.set(words, { y: 8, autoAlpha: 0 });
        gsap.set(mascot, { y: 60 * k, rotate: -9, autoAlpha: 0, transformOrigin: '50% 100%' });
        root.classList.add('is-anim-ready');

        /* ---- entrance (plays forward on enter, reverses when scrolled back above) ---- */
        const tl = gsap.timeline({
          defaults: { ease: EASE.out },
          scrollTrigger: { trigger: root, start: 'top 72%', toggleActions: 'play none none reverse' },
        });
        tl.to(photo, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'power3.inOut' }, 0)
          .to(photoImg, { scale: 1, duration: 2, ease: 'power2.out' }, 0)
          .to(polaroid, { y: 0, rotate: 0, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.4)' }, 0.55)
          .to(lines, { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.12 }, 0.15)
          .set(masks, { clipPath: 'none' }, 0.85)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', skewX: 0, duration: 1, ease: EASE.inOut }, 0.4)
          .to(block, { rotate: 0, scale: 1, autoAlpha: 1, duration: 0.8, ease: 'back.out(1.7)' }, 0.88)
          .to(copy, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.14 }, 0.7)
          .to(arrow, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0.95)
          .to(words, { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.022, ease: EASE.outSoft }, 1.0)
          .to(mascot, { y: 0, rotate: 0, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.5)' }, 1.15);

        /* ---- restrained scroll parallax ---- */
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: desktop ? 0.6 : true },
          })
          .fromTo(q('[data-dna-parallax="yellow"]'), { yPercent: 6 * k }, { yPercent: -6 * k }, 0)
          .fromTo(q('[data-dna-parallax="mascot"]'), { y: 26 * k }, { y: -26 * k }, 0);
      });

      return () => mm.revert();
    },
    { scope },
  );
}
