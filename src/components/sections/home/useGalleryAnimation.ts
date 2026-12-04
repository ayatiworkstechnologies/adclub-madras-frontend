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
 *  - Headline lines rise out of their masks, the hollow "GALLERY" draws on and
 *    its yellow block settles; the description and mascot follow.
 *  - Prints are laid down one by one (~1.3s overall): a short rise, a small
 *    rotation offset easing back to the designed angle, and a directional mask.
 *  - Desktop + fine pointer: the mascot and squiggles drift 3-6px with the cursor.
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
        const mascot = q('[data-gl-mascot]');
        const squiggles = q('[data-gl-squiggle]');
        const copy = q('[data-gl-reveal]');
        const cta = q('[data-gl-cta]');
        const prints = q('[data-gp-enter]') as HTMLElement[];
        const photos = q('[data-gl-photos]')[0] ?? root;

        gsap.set(masks, { clipPath: LINE_MASK });
        gsap.set(lines, { yPercent: 112, autoAlpha: 0 });
        gsap.set(word, { clipPath: 'inset(-25% 100% -25% -10%)', skewX: -8 });
        gsap.set(block, { xPercent: -24, yPercent: 8, rotate: -14, scale: 0.8, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(mascot, { y: 18, rotation: -8, autoAlpha: 0, transformOrigin: '50% 100%' });
        gsap.set(squiggles, { autoAlpha: 0, scale: 0.96 });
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
          .to(lines, { yPercent: 0, autoAlpha: 1, duration: 1, ease: EASE.out, stagger: 0.12 }, 0)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', skewX: 0, duration: 0.95, ease: EASE.inOut }, 0.2)
          .to(block, { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 0.85, ease: 'power3.out' }, 0.45)
          .to(mascot, { y: 0, rotation: 0, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.6)' }, 0.35)
          .to(squiggles, { autoAlpha: 1, scale: 1, duration: 1.1 }, 0.3)
          .to(copy, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.5)
          .set(masks, { clipPath: 'none' }, 1.5);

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

        // Cursor depth: only the mascot and squiggles, a few px, never the photos.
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
