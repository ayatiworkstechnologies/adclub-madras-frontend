'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { MADDYS_LETTERING, STARBURST } from '@/components/sections/home/story-artwork';
import { cn } from '@/lib/utils/cn';
import { isDraftFile } from '@/lib/cms/media';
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

/** Pencil tip inside the pencil box (% of its width / height), measured from the artwork. */
const TIP = { x: 0.8516, y: 0.8228 };
/** Writing pose: tip down, body leaning up-right, smaller so it doesn't cover the copy. */
const WRITE = { rotation: 75, scale: 0.6 };
/** Points sampled along each letter outline for the tip to trace. */
const SAMPLES = 12;

/**
 * MADDYS award pencil (plays once the stage is in view, reverses when scrolled
 * back above it):
 *
 *   1. The pencil drops in from the top, tip down, to the start of the "M".
 *   2. Its tip traces each letter while that letter is drawn: it writes MADDYS.
 *   3. It flies back to its resting pose; the starburst opens behind the tip,
 *      the mascot rises from behind the pencil and the dotted path is drawn.
 *
 * The rig pivots on the pencil tip, so rotation/scale never move the tip and
 * the trace is exact at any size (positions are measured on refresh).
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

      mm.add({ motion: MEDIA.motion, desktop: MEDIA.desktop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as Record<string, boolean>;
        if (!motion) {
          root.classList.add('is-anim-ready');
          return;
        }

        const rig = q('[data-mp-rig]')[0] as HTMLElement | undefined;
        if (!rig) return;
        const stage = rig.parentElement as HTMLElement;
        const mascotEl = q('[data-mp-mascot]');
        const star = q('[data-mp-star]');
        const text = q('[data-mp-text]');
        const letters = Array.from(root.querySelectorAll<SVGGeometryElement>('[data-mp-letter]'));
        const dots = Array.from(root.querySelectorAll<SVGGeometryElement>('[data-mp-dots-reveal]'));

        /* ---- geometry: letter points as offsets of the resting tip (px) ---- */
        let cacheKey = '';
        let traces: { x: number; y: number }[][] = [];
        const measure = () => {
          const r = root.getBoundingClientRect();
          const key = `${Math.round(r.width)}x${Math.round(r.height)}`;
          if (key === cacheKey) return traces;
          cacheKey = key;
          const st = stage.getBoundingClientRect();
          const tipX = st.left - r.left + TIP.x * st.width;
          const tipY = st.top - r.top + TIP.y * st.height;
          traces = letters.map((el) => {
            const m = el.getScreenCTM();
            const len = el.getTotalLength();
            return Array.from({ length: SAMPLES + 1 }, (_, i) => {
              const p = el.getPointAtLength((len * i) / SAMPLES);
              const sp = m ? new DOMPoint(p.x, p.y).matrixTransform(m) : new DOMPoint(p.x, p.y);
              return { x: sp.x - r.left - tipX, y: sp.y - r.top - tipY };
            });
          });
          return traces;
        };
        const first = () => measure()[0]?.[0] ?? { x: -stage.offsetWidth * 0.5, y: stage.offsetHeight * 0.3 };

        /* ---- initial states ---- */
        gsap.set(rig, {
          transformOrigin: `${TIP.x * 100}% ${TIP.y * 100}%`,
          x: () => first().x,
          y: () => first().y - root.offsetHeight,
          rotation: WRITE.rotation,
          scale: WRITE.scale,
          autoAlpha: 0,
          force3D: true,
        });
        gsap.set(mascotEl, MASCOT_HIDDEN);
        gsap.set(star, { scale: 0.35, rotation: -14, autoAlpha: 0, transformOrigin: '10% 63%' });
        gsap.set(text, { autoAlpha: 0 });
        const dash = (els: SVGGeometryElement[]) =>
          els.forEach((el) => {
            const len = el.getTotalLength() + 1;
            gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
          });
        dash(letters);
        dash(dots);
        root.classList.add('is-anim-ready');

        /* ---- choreography ---- */
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root,
            start: desktop ? 'top 40%' : 'top 70%',
            toggleActions: 'play none none reverse',
            invalidateOnRefresh: true,
          },
        });

        // 1. Drop in from the top to the start of the first letter.
        tl.to(rig, { autoAlpha: 1, duration: 0.2 }, 0).to(
          rig,
          { x: () => first().x, y: () => first().y, duration: 0.9, ease: 'power2.out' },
          0,
        );

        // 2. Write: the tip traces each letter while it is drawn.
        const PER_LETTER = 0.34;
        let t = 0.9;
        letters.forEach((letter, li) => {
          tl.to(letter, { strokeDashoffset: 0, duration: PER_LETTER }, t).to(
            rig,
            {
              keyframes: Array.from({ length: SAMPLES + 1 }, (_, i) => ({
                x: () => measure()[li][i].x,
                y: () => measure()[li][i].y,
                duration: PER_LETTER / (SAMPLES + 1),
              })),
            },
            t,
          );
          t += PER_LETTER;
        });
        if (!letters.length) {
          // CMS word without hand-drawn outlines: sweep along the curve while it fades in.
          tl.to(text, { autoAlpha: 1, duration: 1.2 }, t).to(rig, { x: '+=180', y: '-=90', duration: 1.2, ease: 'sine.inOut' }, t);
          t += 1.2;
        }

        // 3. Back to the resting pose, then the starburst, mascot and dotted path.
        tl.to(rig, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1, ease: 'power3.inOut' }, t + 0.1)
          .to(star, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.7, ease: 'back.out(1.6)' }, t + 0.75)
          .to(mascotEl, { xPercent: 0, yPercent: 0, duration: 0.8, ease: 'power2.out' }, t + 1.05)
          .to(dots, { strokeDashoffset: 0, duration: 0.6, ease: 'power1.inOut' }, t + 0.9);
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
            data-mp-text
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
            unoptimized={isDraftFile(pencil.src)}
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
