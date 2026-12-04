'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { LINE_MASK } from './useAdvertisingDnaAnimation';

/** Closed mask per entrance direction: the print is uncovered from that side. */
const CLOSED: Record<string, string> = {
  up: 'inset(100% 0% 0% 0%)',
  down: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
};

/**
 * Gallery Moments motion. ScrollTrigger only starts each entrance (once);
 * nothing is scrubbed and no scroll space is added.
 *  - The yellow camera panel swells up from its base, the camera mascot pops
 *    up on its hump, the sage starbursts spin open and the corner marks fade in.
 *  - Headline lines rise out of their masks, the hollow "GALLERY" draws on and
 *    its ivory block settles; the description follows.
 *  - Prints are laid down one by one (~1.3s overall): a short rise, a small
 *    rotation offset easing back to the designed angle, and a directional mask.
 *  - Desktop + fine pointer: the starbursts (and, gently, the mascot) drift with the cursor.
 * Hover lifts are CSS on a separate wrapper (see GalleryPhoto). Reduced motion
 * shows the final composition.
 */
export function useGalleryAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ motion: MEDIA.motion, desktop: MEDIA.desktop, fine: MEDIA.finePointer }, (ctx) => {
        const { motion, desktop, fine } = ctx.conditions as Record<string, boolean>;
        if (!motion) {
          root.classList.add('is-anim-ready');
          return;
        }

        const masks = q('[data-story-mask]');
        const lines = q('[data-story-line]');
        const word = q('[data-outline-word]');
        const block = q('[data-outline-highlight]');
        const blob = q('[data-gl-blob]');
        const stars = q('[data-gl-star]');
        const marks = q('[data-gl-mark]');
        const mascot = q('[data-gl-mascot]');
        const copy = q('[data-gl-reveal]');
        const cta = q('[data-gl-cta]');
        const prints = q('[data-gp-enter]') as HTMLElement[];
        const photos = q('[data-gl-photos]')[0] ?? root;

        gsap.set(masks, { clipPath: LINE_MASK });
        gsap.set(lines, { y: 0, yPercent: 112, autoAlpha: 0 });
        gsap.set(word, { clipPath: 'inset(-25% 100% -25% -10%)', skewX: -8 });
        gsap.set(block, { x: 0, y: 0, xPercent: -24, yPercent: 8, rotate: -14, scale: 0.8, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(blob, { scaleX: 0.9, scaleY: 0.82, autoAlpha: 0, transformOrigin: '50% 100%' });
        gsap.set(stars, { scale: 0.4, rotation: -60, autoAlpha: 0, transformOrigin: '50% 50%' });
        gsap.set(marks, { autoAlpha: 0 });
        gsap.set(mascot, { y: 24, scale: 0.85, rotation: -8, autoAlpha: 0, transformOrigin: '50% 100%' });
        gsap.set(copy, { y: 20, autoAlpha: 0 });
        gsap.set(cta, { y: 14, autoAlpha: 0 });
        prints.forEach((el, i) => {
          gsap.set(el, {
            y: desktop ? 32 : 18,
            rotation: (i % 2 ? 1 : -1) * (desktop ? 3 : 2),
            autoAlpha: 0,
            clipPath: CLOSED[el.dataset.reveal ?? 'up'],
            transformOrigin: '50% 80%',
          });
        });
        root.classList.add('is-anim-ready');

        gsap
          .timeline({ defaults: { ease: EASE.outSoft }, scrollTrigger: { trigger: root, start: desktop ? 'top 70%' : 'top 80%', once: true } })
          .to(blob, { scaleX: 1, scaleY: 1, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.3)' }, 0)
          .to(stars, { scale: 1, rotation: 0, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.5)', stagger: 0.07 }, 0.1)
          .to(marks, { autoAlpha: 1, duration: 0.8 }, 0.4)
          .to(mascot, { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.8)' }, 0.45)
          .to(lines, { yPercent: 0, autoAlpha: 1, duration: 1, ease: EASE.out, stagger: 0.12 }, 0.2)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', skewX: 0, duration: 0.95, ease: EASE.inOut }, 0.4)
          .to(block, { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 0.85, ease: 'power3.out' }, 0.65)
          .to(copy, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.7)
          .set(masks, { clipPath: 'none' }, 1.7);

        // Prints: ~0.75s each, 55ms apart -> about 1.3s for the whole collage.
        gsap
          .timeline({ scrollTrigger: { trigger: photos, start: desktop ? 'top 82%' : 'top 88%', once: true } })
          .to(prints, {
            y: 0,
            rotation: 0,
            autoAlpha: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.75,
            ease: 'power3.out',
            stagger: 0.055,
            // Hand the print back to CSS (hover shadow must not be clipped).
            onComplete() {
              gsap.set(this.targets(), { clearProps: 'clipPath,transform' });
            },
          })
          .to(cta, { y: 0, autoAlpha: 1, duration: 0.7, ease: EASE.outSoft }, 0.6);

        if (!desktop || !fine) return;

        // Cursor depth: starbursts and mascot only, a few px, never the photos.
        const layers = (q('[data-gl-depth]') as HTMLElement[]).map((el) => ({
          depth: Number(el.dataset.glDepth) || 4,
          x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3.out' }),
        }));
        const move = (e: PointerEvent) => {
          const r = root.getBoundingClientRect();
          const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
          const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
          layers.forEach((l) => {
            l.x(-nx * l.depth);
            l.y(-ny * l.depth);
          });
        };
        const reset = () => layers.forEach((l) => (l.x(0), l.y(0)));
        root.addEventListener('pointermove', move);
        root.addEventListener('pointerleave', reset);
        return () => {
          root.removeEventListener('pointermove', move);
          root.removeEventListener('pointerleave', reset);
        };
      });

      return () => mm.revert();
    },
    { scope },
  );
}
