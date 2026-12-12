'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';

/*
 * Membership page choreography. Headlines are handled by the shared
 * `useHeadingReveal`; these hooks animate everything else in each section.
 * Every hook only runs with motion allowed: reduced motion shows the final
 * layout, and the global `anim-fallback-reveal` keyframe covers no-JS.
 *
 * Triggers play once (toggleActions, not `once: true`, so ScrollTrigger's
 * refresh loop survives a page that loads scrolled past several sections).
 */
const PLAY_ONCE = 'play none none none';

/**
 * "UNITED BY CREATIVITY."
 *  - Laurels grow up from their stems, swinging in from outside, then keep a
 *    slow breathing sway.
 *  - Paragraphs fade up out of a soft blur.
 *  - On scroll the laurels drift at a different speed (light parallax).
 */
export function useIntroAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motion, () => {
        const left = q('[data-laurel="left"]');
        const right = q('[data-laurel="right"]');
        const copy = q('[data-intro-copy]');

        gsap.set(left, { rotate: -38, scale: 0.4, autoAlpha: 0, transformOrigin: '80% 100%' });
        gsap.set(right, { rotate: 38, scale: 0.4, autoAlpha: 0, transformOrigin: '20% 100%' });
        gsap.set(copy, { y: 24, autoAlpha: 0, filter: 'blur(8px)' });
        root.classList.add('is-anim-ready');

        gsap
          .timeline({ scrollTrigger: { trigger: root, start: 'top 75%', toggleActions: PLAY_ONCE } })
          .to([left, right], { rotate: 0, scale: 1, autoAlpha: 1, duration: 1.2, ease: 'back.out(1.5)' }, 0.15)
          .to(copy, { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.9, stagger: 0.15, ease: EASE.outSoft }, 0.35)
          .add(() => {
            gsap.to(left, { rotate: -4, duration: 2.8, ease: EASE.float, yoyo: true, repeat: -1 });
            gsap.to(right, { rotate: 4, duration: 2.8, ease: EASE.float, yoyo: true, repeat: -1, delay: 0.4 });
          });

        gsap.fromTo(
          q('[data-laurel-wrap]'),
          { y: 40 },
          { y: -40, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });

      mm.add(MEDIA.reduce, () => root.classList.add('is-anim-ready'));
      return () => mm.revert();
    },
    { scope },
  );
}

/**
 * "WHY BECOME A MEMBER?"
 *  - Quote fades up; the ink dots pop in one after another and spin slowly.
 *  - Bubbles pop from their tails with a springy overshoot, staggered across
 *    the grid; each icon lands after its bubble, then floats.
 *  - Fine pointers: bubbles tilt in 3D toward the cursor.
 */
export function useBenefitsAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motion, () => {
        const quote = q('[data-benefit-quote]');
        const dots = q('[data-benefit-dots]');
        const cards = q('[data-benefit-card]');
        const icons = q('[data-benefit-icon]');
        const text = q('[data-benefit-text]');

        gsap.set(quote, { y: 20, autoAlpha: 0 });
        gsap.set(dots, { scale: 0, rotate: -90, autoAlpha: 0 });
        cards.forEach((card, i) => {
          const leftColumn = i % 2 === 0;
          gsap.set(card, {
            scale: 0.55,
            y: 70,
            rotate: leftColumn ? -9 : 9,
            autoAlpha: 0,
            transformOrigin: leftColumn ? '15% 95%' : '85% 5%',
          });
        });
        gsap.set(icons, { scale: 0, rotate: -25, autoAlpha: 0 });
        gsap.set(text, { y: 14, autoAlpha: 0 });
        root.classList.add('is-anim-ready');

        gsap
          .timeline({ scrollTrigger: { trigger: root, start: 'top 70%', toggleActions: PLAY_ONCE } })
          .to(quote, { y: 0, autoAlpha: 1, duration: 0.8, ease: EASE.outSoft }, 0.3)
          .to(dots, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.9, ease: 'back.out(2)' }, 0.1)
          .to(cards, { scale: 1, y: 0, rotate: 0, autoAlpha: 1, duration: 1, ease: 'elastic.out(1, 0.75)', stagger: 0.14 }, 0.2)
          .to(text, { y: 0, autoAlpha: 1, duration: 0.6, ease: EASE.outSoft, stagger: 0.07 }, 0.55)
          .to(icons, { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.8, ease: 'back.out(2.2)', stagger: 0.14 }, 0.6)
          .add(() => {
            icons.forEach((icon, i) => {
              gsap.to(icon, { y: -6, rotate: i % 2 ? 4 : -4, duration: 1.8 + i * 0.25, ease: EASE.float, yoyo: true, repeat: -1 });
            });
            gsap.to(dots, { rotate: 360, duration: 40, ease: 'none', repeat: -1 });
          });

        // 3D tilt toward the pointer.
        const tiltCleanups: (() => void)[] = [];
        const pointer = gsap.matchMedia();
        pointer.add(MEDIA.finePointer, () => {
          q<HTMLElement>('[data-tilt]').forEach((el) => {
            gsap.set(el, { transformPerspective: 800 });
            const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
            const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
            const move = (e: PointerEvent) => {
              const r = el.getBoundingClientRect();
              ry(((e.clientX - r.left) / r.width - 0.5) * 14);
              rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
            };
            const leave = () => {
              rx(0);
              ry(0);
            };
            el.addEventListener('pointermove', move);
            el.addEventListener('pointerleave', leave);
            tiltCleanups.push(() => {
              el.removeEventListener('pointermove', move);
              el.removeEventListener('pointerleave', leave);
            });
          });
        });

        return () => {
          tiltCleanups.forEach((fn) => fn());
          pointer.revert();
        };
      });

      mm.add(MEDIA.reduce, () => root.classList.add('is-anim-ready'));
      return () => mm.revert();
    },
    { scope },
  );
}

/**
 * "ANNUAL MEMBERSHIP FEES."
 *  - Period line fades in under the headline.
 *  - Tickets flip up from the table (3D rotateX), one after another.
 *  - The perforation line tears across, prices slide in and the total
 *    counts up from zero.
 *  - The Join Now button springs in last.
 */
export function useFeesAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motion, () => {
        const period = q('[data-fees-period]');
        const tickets = q('[data-ticket]');
        const lines = q('[data-ticket-line]');
        const rows = q('[data-ticket-row]');
        const counts = q<HTMLElement>('[data-count]');
        const cta = q('[data-fees-cta]');

        gsap.set(period, { y: 10, autoAlpha: 0 });
        gsap.set(tickets, { rotationX: -75, y: 80, autoAlpha: 0, transformPerspective: 1000, transformOrigin: '50% 100%' });
        gsap.set(lines, { scaleX: 0, transformOrigin: '0% 50%' });
        gsap.set(rows, { y: 12, autoAlpha: 0 });
        gsap.set(cta, { scale: 0.6, y: 20, autoAlpha: 0 });
        root.classList.add('is-anim-ready');

        const format = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
        const tl = gsap
          .timeline({ scrollTrigger: { trigger: root, start: 'top 70%', toggleActions: PLAY_ONCE } })
          .to(period, { y: 0, autoAlpha: 1, duration: 0.6, ease: EASE.outSoft }, 0.3)
          .to(tickets, { rotationX: 0, y: 0, autoAlpha: 1, duration: 1.1, ease: EASE.out, stagger: 0.15 }, 0.25)
          .to(lines, { scaleX: 1, duration: 0.7, ease: EASE.inOut, stagger: 0.15 }, 0.7)
          .to(rows, { y: 0, autoAlpha: 1, duration: 0.5, ease: EASE.outSoft, stagger: 0.06 }, 0.75);

        counts.forEach((el, i) => {
          const target = Number(el.dataset.count);
          const state = { value: 0 };
          el.textContent = format(0);
          tl.to(state, { value: target, duration: 1.4, ease: 'power2.out', onUpdate: () => (el.textContent = format(state.value)) }, 0.9 + i * 0.15);
        });

        tl.to(cta, { scale: 1, y: 0, autoAlpha: 1, duration: 0.8, ease: 'back.out(2)' }, 1.3);

        return () => counts.forEach((el) => (el.textContent = format(Number(el.dataset.count))));
      });

      mm.add(MEDIA.reduce, () => root.classList.add('is-anim-ready'));
      return () => mm.revert();
    },
    { scope },
  );
}
