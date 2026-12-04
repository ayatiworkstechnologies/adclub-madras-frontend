'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { LINE_MASK } from './useAdvertisingDnaAnimation';

/**
 * Advertising Education choreography.
 *
 * Timeline A, editorial entrance (plays on enter, reverses when scrolled back above):
 *   1. "ADVERTISING" rises out of its line mask.
 *   2. "EDUCATION" is wiped in on its own; the yellow block swings in behind it
 *      from a small rotation and a sideways offset.
 *   3. "FOR TOMORROW'S", then "TRAILBLAZERS." rise in.
 *   4. The green strip is unmasked left to right (rough edges untouched), then the
 *      handwritten statement is written on and its brush stroke drawn.
 *   5. Photograph: frame turns in from a small offset, the photo is wiped in while
 *      settling from 1.08 to 1, the tape is stuck on last.
 *   6. Dots pop in from the centre; programme copy and CTA rise in.
 *   Desktop runs it as one timeline; below 1024px each block (headline + strip,
 *   photograph, copy) gets its own trigger so nothing plays off-screen.
 *
 * Timeline B, scroll-linked (scrubbed): restrained parallax on the photograph and
 * the dot cluster. The mascot and disc are scrubbed by <EducationMascotAnimation />
 * with the same trigger window.
 *
 * Reduced motion: nothing is hidden or moved.
 */
export function useEducationAnimation(scope: RefObject<HTMLElement | null>) {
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

        const masks = q('[data-story-mask]');
        const lines = q('[data-story-line]');
        const word = q('[data-outline-word]');
        const block = q('[data-outline-highlight]');
        const strip = q('[data-edu-strip]');
        const statement = q('[data-edu-statement]');
        const brush = q('[data-edu-brush]');
        const card = q('[data-edu-card]');
        const photoMask = q('[data-edu-photo-mask]');
        const photoImg = q('[data-edu-photo-img]');
        const tape = q('[data-edu-tape]');
        const dots = q('[data-edu-dot]');
        const copy = q('[data-edu-reveal]');

        /* ---- initial states ---- */
        gsap.set(masks, { clipPath: LINE_MASK });
        gsap.set(lines, { y: 0, yPercent: 112, rotate: 1.5, autoAlpha: 1 });
        gsap.set(word, { clipPath: 'inset(-25% 100% -25% -10%)', skewX: -8 });
        gsap.set(block, { x: 0, rotate: -14, xPercent: -45, scale: 0.7, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(strip, { clipPath: 'inset(-4% 100% -4% 0%)', autoAlpha: 1 });
        gsap.set(statement, { clipPath: 'inset(-20% 100% -20% -4%)', autoAlpha: 1 });
        gsap.set(brush, { clipPath: 'inset(-40% 100% -40% 0%)', autoAlpha: 1 });
        gsap.set(card, { rotation: 7, y: 40 * k, scale: 0.94, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(photoMask, { clipPath: 'inset(0% 100% 0% 0%)' });
        gsap.set(photoImg, { scale: 1.08, transformOrigin: '50% 50%' });
        gsap.set(tape, { scaleX: 0, autoAlpha: 0, transformOrigin: '0% 50%' });
        gsap.set(dots, { scale: 0, autoAlpha: 0, transformOrigin: '50% 50%' });
        gsap.set(copy, { y: 28, autoAlpha: 0 });
        root.classList.add('is-anim-ready');

        /* ---- Timeline A ---- */
        const entrance = (trigger: Element) =>
          gsap.timeline({
            defaults: { ease: EASE.out },
            scrollTrigger: { trigger, start: desktop ? 'top 72%' : 'top 82%', toggleActions: 'play none none reverse' },
          });
        const headline = entrance(root);
        const photoTl = desktop ? headline : entrance(q('[data-edu-photo]')[0] ?? root);
        const copyTl = desktop ? headline : entrance(q('[data-edu-copy]')[0] ?? root);
        const photoAt = desktop ? 0.45 : 0;
        const copyAt = desktop ? 1.25 : 0;

        headline
          .to(lines[0] ?? [], { yPercent: 0, rotate: 0, duration: 1.1 }, 0)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', skewX: 0, duration: 1, ease: EASE.inOut }, 0.2)
          .to(block, { rotate: 0, xPercent: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.6)' }, 0.62)
          .to(lines.slice(1), { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.14 }, 0.42)
          .set(masks, { clipPath: 'none' }, 1.5)
          .to(strip, { clipPath: 'inset(-4% 0% -4% 0%)', duration: 1.3, ease: EASE.inOut }, 0.3)
          .to(statement, { clipPath: 'inset(-20% -4% -20% -4%)', duration: 1.1, ease: 'power2.inOut' }, 1.05)
          .to(brush, { clipPath: 'inset(-40% 0% -40% 0%)', duration: 0.6, ease: 'power2.inOut' }, 1.85);

        photoTl
          .to(card, { rotation: 0, y: 0, scale: 1, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.3)' }, photoAt)
          .to(photoMask, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: EASE.inOut }, photoAt + 0.3)
          .to(photoImg, { scale: 1, duration: 1.8, ease: 'power2.out' }, photoAt + 0.3)
          .to(tape, { scaleX: 1, autoAlpha: 1, duration: 0.55, ease: 'power3.out' }, photoAt + 1.05)
          .to(dots, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'back.out(2.2)', stagger: { amount: 0.45, from: 'center' } }, photoAt + 0.55);

        copyTl.to(copy, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.14 }, copyAt);

        /* ---- Timeline B: restrained scroll parallax ---- */
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: desktop ? 0.8 : true, invalidateOnRefresh: true },
          })
          .fromTo(q('[data-edu-parallax="photo"]'), { y: 30 * k }, { y: -30 * k }, 0)
          .fromTo(q('[data-edu-parallax="dots"]'), { y: 48 * k, rotation: -6 }, { y: -36 * k, rotation: 6 }, 0);
      });

      return () => mm.revert();
    },
    { scope },
  );
}
