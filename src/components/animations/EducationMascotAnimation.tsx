'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { cn } from '@/lib/utils/cn';
import type { ImageAsset } from '@/types/homepage';
import { MEDIA, gsap, useGSAP } from './gsap';

/**
 * Stage = the yellow disc's box (329 x 329 design px). The mascot box
 * (300.6 x 318.3) sits at 405.3 / 237.6 on the artboard, the disc at
 * 395.2 / 194.3, so inside the stage it is placed in % of the disc.
 */
const MASCOT_BOX = { left: '3.061%', top: '13.161%', width: '91.287%' };

/** Directional mask (top edge moves up) used while the mascot rises. Negative insets leave room for the feet and pointer drift. */
const MASK_HIDDEN = 'inset(64% -20% -30% -20%)';
const MASK_OPEN = 'inset(-20% -20% -30% -20%)';

/**
 * Graduate mascot over its yellow disc, scroll-driven (scrubbed, reversible,
 * no pinning). The artwork is one image and is animated as one layer.
 *
 *    6-48%  disc grows in from the left behind the mascot
 *   12-62%  mascot rises out of a mask: translate up, rotate to upright, scale to size
 *           (this is the window in which the stage is actually on screen)
 *   62-100% holds the exact reference pose
 *
 * Wrappers keep layout and motion apart:
 *   stage (layout, set by the parent)
 *     [data-em-disc]                 disc reveal
 *     [data-em-pointer]              mouse parallax (fine pointers only)
 *       [data-em-mask]               directional mask
 *         [data-em-mascot]           rise / rotate / scale
 *
 * Desktop: the parent section is the trigger, `top 85%` -> `bottom 75%`.
 * Smaller screens: the stage itself, with shorter distances.
 * Reduced motion: the final composition, no pointer effect.
 */
export function EducationMascotAnimation({ mascot, className }: { mascot: ImageAsset; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ motion: MEDIA.motion, desktop: MEDIA.desktop, tablet: '(min-width: 768px)' }, (ctx) => {
        const { motion, desktop, tablet } = ctx.conditions as Record<string, boolean>;
        if (!motion) {
          root.classList.add('is-anim-ready');
          return;
        }
        const k = desktop ? 1 : tablet ? 0.75 : 0.55;
        const disc = q('[data-em-disc]');
        const mask = q('[data-em-mask]');
        const art = q('[data-em-mascot]');

        gsap.set(disc, { x: 0, scale: 0.55, xPercent: -14 * k, autoAlpha: 0, transformOrigin: '30% 70%' });
        gsap.set(mask, { clipPath: MASK_HIDDEN });
        gsap.set(art, { y: 0, yPercent: 24 * k, rotation: -8, scale: 0.88, autoAlpha: 0, transformOrigin: '50% 100%', force3D: true });
        root.classList.add('is-anim-ready');

        const section = root.closest('section') ?? root;
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: desktop
              ? { trigger: section, start: 'top 85%', end: 'bottom 75%', scrub: 1, invalidateOnRefresh: true }
              : { trigger: root, start: 'top 92%', end: 'bottom 62%', scrub: 1, invalidateOnRefresh: true },
          })
          .to(disc, { autoAlpha: 1, duration: 0.06 }, 0.06)
          .to(disc, { scale: 1, xPercent: 0, duration: 0.42, ease: 'power2.out' }, 0.06)
          .to(art, { autoAlpha: 1, duration: 0.05 }, 0.12)
          .to(mask, { clipPath: MASK_OPEN, duration: 0.44, ease: 'power1.inOut' }, 0.12)
          .to(art, { yPercent: 0, rotation: 0, scale: 1, duration: 0.5, ease: 'sine.out' }, 0.12)
          // Hold the final pose for the rest of the scroll range.
          .to({}, { duration: 0.38 }, 0.62);
      });

      // Subtle mouse parallax: max ~6px / 1.2deg, fine pointers on desktop only.
      mm.add(`${MEDIA.motion} and ${MEDIA.finePointer} and ${MEDIA.desktop}`, () => {
        const target = root.querySelector<HTMLElement>('[data-em-pointer]');
        const section = root.closest('section');
        if (!target || !section) return;
        const xTo = gsap.quickTo(target, 'x', { duration: 0.9, ease: 'power3.out' });
        const yTo = gsap.quickTo(target, 'y', { duration: 0.9, ease: 'power3.out' });
        const rTo = gsap.quickTo(target, 'rotation', { duration: 1.1, ease: 'power3.out' });

        const onMove = (e: PointerEvent) => {
          const r = root.getBoundingClientRect();
          const nx = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2));
          const ny = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2));
          xTo(nx * 6);
          yTo(ny * 5);
          rTo(nx * 1.2);
        };
        const onLeave = () => {
          xTo(0);
          yTo(0);
          rTo(0);
        };
        section.addEventListener('pointermove', onMove);
        section.addEventListener('pointerleave', onLeave);
        return () => {
          section.removeEventListener('pointermove', onMove);
          section.removeEventListener('pointerleave', onLeave);
          gsap.set(target, { clearProps: 'transform' });
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} data-anim-scope aria-hidden className={cn('pointer-events-none aspect-square', className)}>
      <div data-em-disc data-anim-hide className="absolute inset-0 rounded-full bg-yellow" />
      <div data-em-pointer className="absolute" style={MASCOT_BOX}>
        <div data-em-mask>
          <div data-em-mascot data-anim-hide>
            <Image
              src={mascot.src}
              alt={mascot.alt}
              width={mascot.width}
              height={mascot.height}
              sizes="(min-width: 1024px) 21vw, (min-width: 768px) 31vw, 54vw"
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
