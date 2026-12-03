'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { MADDYS_LETTERING, STARBURST } from '@/components/sections/home/story-artwork';
import { cn } from '@/lib/utils/cn';
import type { ImageAsset } from '@/types/homepage';
import { MEDIA, gsap, useGSAP } from './gsap';

/* -------------------------------------------------------------------------- */
/* Composition                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Illustration stage ("board"): 840 x 660 design px, placed at MADDYS
 * x 600 / y -20 on the 1440 artboard. Every layer is positioned in % of the
 * board, so the composition stays intact at any size.
 */
const BOARD = { w: 840, h: 660 };
const place = (x: number, y: number, w: number) => ({
  left: `${(x / BOARD.w) * 100}%`,
  top: `${(y / BOARD.h) * 100}%`,
  width: `${(w / BOARD.w) * 100}%`,
});

/** Pencil image box (the transparent canvas, 637 x 570) inside the board. */
const PENCIL = { x: 142, y: 11, w: 637, h: 570 };
/** Mascot image box (300 x 300) relative to the pencil box. */
const MASCOT = { x: 221, y: 47, w: 300 };

/**
 * The mascot artwork ends in a straight cut along its hands (rotated 39.4deg,
 * parallel to the pencil's top edge). Clipping to the half-plane above that
 * cut and sliding the art along the cut's normal makes it rise from behind the
 * pencil without a second image. Values are % of the mascot box.
 */
const MASCOT_CLIP = 'polygon(-16.67% -16.67%, 116.67% -16.67%, 116.67% 125.27%, -16.67% 15.75%)';
const MASCOT_HIDDEN = { xPercent: -27.82, yPercent: 33.87 };

/* -------------------------------------------------------------------------- */
/* Timeline                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Pencil keyframes as offsets from the final pose, per scroll progress.
 * x/y are % of the pencil box, rotation in degrees (added to the artwork's own
 * 38.75deg), scale is absolute. Multiplied by a per-breakpoint distance factor.
 */
const POSE = {
  start: { xPercent: 52, yPercent: -30, rotation: -17, scale: 0.8 }, // 0%: upper right, partly off-stage
  entered: { xPercent: 26, yPercent: -16, rotation: -10, scale: 0.88 }, // 25%
  travelled: { xPercent: 7, yPercent: -5, rotation: -3, scale: 0.96 }, // 50%
  near: { xPercent: 2.5, yPercent: -1.5, rotation: -1, scale: 0.985 }, // 70%
};

/**
 * MADDYS award pencil, scroll-driven (scrubbed, reversible, no pinning):
 *
 *   0-25%   pencil glides in from the upper right (translate + rotate + scale)
 *  25-50%   travels diagonally, aligning to the artwork's angle; mascot starts to peek
 *  50-70%   mascot rises from behind the pencil, hands landing on its edge
 *  70-85%   pencil settles into the reference pose; yellow starburst opens
 *  85-100%  curved MADDYS lettering is drawn, then the dotted path under it
 *
 * Wrappers: [data-mp-rig] (GSAP pose) > pencil image + [data-mp-mascot-clip]
 * (static clip, moves with the pencil) > [data-mp-mascot] (GSAP reveal).
 * Reduced motion shows the final composition.
 */
export function MaddysPencilAnimation({
  pencil,
  mascot,
  curvedText,
  className,
}: {
  pencil: ImageAsset;
  mascot: ImageAsset;
  curvedText: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const useOriginalLettering = curvedText.trim().toUpperCase() === MADDYS_LETTERING.text;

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
        // Shorter travel on smaller screens.
        const k = desktop ? 1 : tablet ? 0.7 : 0.5;
        const pose = (p: (typeof POSE)[keyof typeof POSE]) => ({
          xPercent: p.xPercent * k,
          yPercent: p.yPercent * k,
          rotation: p.rotation * k,
          scale: 1 - (1 - p.scale) * (desktop ? 1 : 0.7),
        });

        const rig = q('[data-mp-rig]');
        const mascotEl = q('[data-mp-mascot]');
        const star = q('[data-mp-star]');
        const letters = Array.from(root.querySelectorAll<SVGGeometryElement>('[data-mp-letter]'));
        const dots = Array.from(root.querySelectorAll<SVGGeometryElement>('[data-mp-dots-reveal]'));

        gsap.set(rig, { ...pose(POSE.start), autoAlpha: 0, transformOrigin: '50% 50%', force3D: true });
        gsap.set(mascotEl, MASCOT_HIDDEN);
        gsap.set(star, { scale: 0.35, rotation: -14, autoAlpha: 0, transformOrigin: '10% 63%' });
        const dash = (els: SVGGeometryElement[]) =>
          els.forEach((el) => {
            const len = el.getTotalLength() + 1;
            gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
          });
        dash(letters);
        dash(dots);
        root.classList.add('is-anim-ready');

        // Desktop follows the whole MADDYS section; smaller screens follow the
        // stage itself because it sits below the copy.
        const section = root.closest('section') ?? root;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: desktop ? section : root,
            start: desktop ? 'top 85%' : 'top 92%',
            end: desktop ? 'bottom 85%' : 'bottom 62%',
            scrub: 1.2,
            invalidateOnRefresh: true,
          },
        });

        tl
          // 0-25%: entrance
          .to(rig, { autoAlpha: 1, duration: 0.04 }, 0)
          .to(rig, { ...pose(POSE.entered), duration: 0.25, ease: 'power1.out' }, 0)
          // 25-50%: diagonal travel
          .to(rig, { ...pose(POSE.travelled), duration: 0.25, ease: 'sine.inOut' }, 0.25)
          // 40-70%: mascot peeks, then rises fully
          .to(mascotEl, { xPercent: MASCOT_HIDDEN.xPercent * 0.62, yPercent: MASCOT_HIDDEN.yPercent * 0.62, duration: 0.1, ease: 'sine.out' }, 0.4)
          .to(mascotEl, { xPercent: 0, yPercent: 0, duration: 0.2, ease: 'power2.out' }, 0.5)
          .to(rig, { ...pose(POSE.near), duration: 0.2, ease: 'sine.inOut' }, 0.5)
          // 70-85%: settle + starburst
          .to(rig, { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, duration: 0.15, ease: 'power2.out' }, 0.7)
          .to(star, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.15, ease: 'power2.out' }, 0.7)
          // 85-100%: lettering, then dotted path
          .to(letters, { strokeDashoffset: 0, duration: 0.07, stagger: 0.012, ease: 'power1.inOut' }, 0.85)
          .to(dots, { strokeDashoffset: 0, duration: 0.07, ease: 'power1.inOut' }, 0.92);
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} data-anim-scope className={cn('relative aspect-[840/660]', className)}>
      {/* Yellow starburst (behind the pencil tip) */}
      <div aria-hidden className="pointer-events-none absolute -z-30 aspect-[549.98/550.76]" style={place(630.45, 132.59, 549.98)}>
        <svg data-mp-star data-anim-hide viewBox={STARBURST.viewBox} className="block size-full overflow-visible" focusable="false">
          <path d={STARBURST.d} fill="var(--yellow)" />
        </svg>
      </div>

      {/* Curved MADDYS lettering + dotted curve */}
      <svg
        aria-hidden
        viewBox={MADDYS_LETTERING.viewBox}
        className="pointer-events-none absolute aspect-[368/202] overflow-visible"
        style={place(36, 423, 368)}
        focusable="false"
      >
        <defs>
          <mask id="mp-dots-mask" maskUnits="userSpaceOnUse" x="-10" y="-10" width="390" height="222">
            <path data-mp-dots-reveal d={MADDYS_LETTERING.dotsRevealPath} fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" />
          </mask>
          <path id="mp-curve" d="M8 160 C 70 100, 170 30, 360 25" />
        </defs>
        {useOriginalLettering ? (
          <g fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round">
            {MADDYS_LETTERING.letters.map((d, i) => (
              <path key={i} data-mp-letter d={d} />
            ))}
          </g>
        ) : (
          // CMS fallback for other words: same outlined treatment on a matching curve.
          <text
            className="font-display font-bold italic"
            fontSize="78"
            letterSpacing="14"
            fill="none"
            stroke="var(--ink)"
            strokeWidth="2.4"
          >
            <textPath href="#mp-curve">{curvedText}</textPath>
          </text>
        )}
        <path d={MADDYS_LETTERING.dots} fill="var(--ink)" mask="url(#mp-dots-mask)" />
      </svg>

      {/* Pencil stage: rig carries the pencil and the mascot together */}
      <div className="pointer-events-none absolute aspect-[637/570]" style={place(PENCIL.x, PENCIL.y, PENCIL.w)}>
        <div data-mp-rig data-anim-hide className="relative size-full will-change-transform">
          <Image
            src={pencil.src}
            alt={pencil.alt}
            width={pencil.width}
            height={pencil.height}
            sizes="(min-width: 1024px) 45vw, 80vw"
            className="block h-auto w-full select-none"
          />
          <div
            data-mp-mascot-clip
            className="absolute aspect-square"
            style={{
              left: `${(MASCOT.x / PENCIL.w) * 100}%`,
              top: `${(MASCOT.y / PENCIL.h) * 100}%`,
              width: `${(MASCOT.w / PENCIL.w) * 100}%`,
              clipPath: MASCOT_CLIP,
            }}
          >
            <div data-mp-mascot className="size-full">
              <Image
                src={mascot.src}
                alt={mascot.alt}
                width={mascot.width}
                height={mascot.height}
                sizes="(min-width: 1024px) 21vw, 38vw"
                className="block size-full select-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
