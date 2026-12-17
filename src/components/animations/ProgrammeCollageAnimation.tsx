'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRef, type CSSProperties } from 'react';
import { CAPTION_TICKS } from '@/components/sections/home/industry-artwork';
import { cn } from '@/lib/utils/cn';
import { isDraftFile } from '@/lib/cms/media';
import type { ImageAsset, ProgrammePhoto } from '@/types/homepage';
import { MEDIA, gsap, useGSAP } from './gsap';

/* -------------------------------------------------------------------------- */
/* Composition (design data, independent of CMS content)                      */
/* -------------------------------------------------------------------------- */

/**
 * Illustration stage: artboard x 760..1350, section y 60..560 (590 x 500).
 * Every layer is placed in % of the stage, so the collage keeps its exact
 * arrangement from mobile to desktop.
 */
const STAGE = { x: 760, y: 60, w: 590, h: 500 };
const place = (x: number, y: number, w: number) => ({
  left: `${((x - STAGE.x) / STAGE.w) * 100}%`,
  top: `${((y - STAGE.y) / STAGE.h) * 100}%`,
  width: `${(w / STAGE.w) * 100}%`,
});

/** Printed photograph (unrotated), 194 x 175: photo window, pin and label in % of the print. */
const PRINT = { w: 194, h: 175 };
const WINDOW = { left: '5.67%', top: '6.86%', width: '87.63%', height: '74.86%' };

/**
 * Collage slots in design order. `center`/`angle` are the reference
 * positions and resting rotations; `from` is each card's entrance offset
 * (% of the print, degrees added to the resting angle, start scale) and
 * `at` its start on the scrubbed timeline.
 */
const SLOTS = [
  // PGDAM: from the upper left, image wiped in from its top-left corner.
  { center: [884.885, 171.37], angle: 10.977, from: { x: -60, y: -48, r: -15, s: 0.88 }, at: 0.04, mask: 'inset(0% 100% 100% 0%)' },
  // Elevate: from the right, opposing rotation.
  { center: [1190.725, 279.015], angle: -10, from: { x: 78, y: 8, r: 13, s: 0.9 }, at: 0.18, mask: 'inset(0% 0% 0% 100%)' },
  // Admates: from below, rotating up into place.
  { center: [951.885, 453.37], angle: 10.977, from: { x: 10, y: 82, r: -12, s: 0.86 }, at: 0.32, mask: 'inset(100% 0% 0% 0%)' },
] as const;

const slotBox = (slot: (typeof SLOTS)[number]) => place(slot.center[0] - PRINT.w / 2, slot.center[1] - PRINT.h / 2, PRINT.w);

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * PGDAM / Elevate / Admates printed photographs, assembled by scroll
 * (one scrubbed master timeline, reversible, no pinning).
 *
 *   4-54%   PGDAM slides in from the upper left, image unmasked from its corner
 *  18-68%   Elevate swings in from the right with an opposing rotation
 *  32-82%   Admates rises from below
 *  55-80%   lounging mascot slides onto the top edge; dotted path is drawn
 *  78-97%   caption ticks pop, handwritten caption is written on
 *  97-100%  hold: the exact reference collage
 *
 * Wrappers per photograph (layout and motion never share a transform):
 *   [data-pc-slot]      position + stacking (hover raises it)
 *   [data-pc-drift]     scroll parallax (scrubbed, different speed per card)
 *   [data-pc-card]      entrance offset (GSAP)
 *   [data-pc-print]     resting rotation + hover lift (CSS only)
 *
 * Hover (fine pointers, once assembled): lift 1.045x, rotation eased toward
 * upright, deeper shadow, photo zooms inside its frame; everything restores
 * on leave. Reduced motion: final collage, no hover lift.
 */
export function ProgrammeCollageAnimation({
  programmes,
  mascot,
  dottedPath,
  caption,
  captionLettering,
  className,
}: {
  programmes: ProgrammePhoto[];
  mascot: ImageAsset;
  dottedPath: ImageAsset;
  caption: string;
  captionLettering?: ImageAsset & { text: string };
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const cards = programmes.slice(0, SLOTS.length);
  const lettering = captionLettering?.text === caption ? captionLettering : undefined;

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
        // Shorter travel and smaller rotations on smaller screens.
        const k = desktop ? 1 : tablet ? 0.7 : 0.5;
        const cardEls = q('[data-pc-card]');
        const masks = q('[data-pc-mask]');
        const drifts = q('[data-pc-drift]');
        const mascotEl = q('[data-pc-mascot]');
        const path = q('[data-pc-path]');
        const ticks = q('[data-pc-tick]');
        const captionEl = q('[data-pc-caption]');

        cardEls.forEach((el, i) => {
          const { from } = SLOTS[i];
          gsap.set(el, { x: 0, y: 0, xPercent: from.x * k, yPercent: from.y * k, rotation: from.r * k, scale: from.s, autoAlpha: 0, force3D: true });
        });
        masks.forEach((el, i) => gsap.set(el, { clipPath: SLOTS[i].mask }));
        gsap.set(mascotEl, { x: 0, xPercent: 45, rotation: 8, autoAlpha: 0, transformOrigin: '20% 100%' });
        gsap.set(path, { clipPath: 'inset(0% 0% 100% 0%)' });
        gsap.set(ticks, { scale: 0, autoAlpha: 0, transformOrigin: '50% 100%' });
        gsap.set(captionEl, { clipPath: 'inset(-30% 100% -30% -2%)' });
        root.classList.add('is-anim-ready');

        const section = root.closest('section') ?? root;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            ...(desktop
              ? { trigger: section, start: 'top 85%', end: 'bottom 85%' }
              : { trigger: root, start: 'top 90%', end: 'bottom 65%' }),
            scrub: 1,
            invalidateOnRefresh: true,
            // Hover lift is enabled only once the collage is assembled.
            onUpdate: (self) => {
              const settled = self.progress > 0.84;
              if ((root.dataset.settled === 'true') !== settled) root.dataset.settled = String(settled);
            },
          },
        });

        cardEls.forEach((el, i) => {
          const { at } = SLOTS[i];
          tl.to(el, { autoAlpha: 1, duration: 0.06 }, at)
            .to(el, { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, duration: 0.5, ease: 'power2.out' }, at)
            .to(masks[i] ?? [], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.36, ease: 'power1.inOut' }, at + 0.08);
        });
        tl.to(mascotEl, { xPercent: 0, rotation: 0, autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, 0.55)
          .to(path, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.22 }, 0.58)
          .to(ticks, { scale: 1, autoAlpha: 1, duration: 0.08, stagger: 0.03, ease: 'back.out(2)' }, 0.78)
          .to(captionEl, { clipPath: 'inset(-30% -2% -30% -2%)', duration: 0.17, ease: 'power1.inOut' }, 0.8)
          .to({}, { duration: 0.03 }, 0.97);

        // Layered parallax: each print drifts at its own speed (desktop/tablet only).
        if (tablet) {
          const speeds = [-26, 18, -12];
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.8, invalidateOnRefresh: true },
            })
            .fromTo(drifts, { y: (i: number) => -speeds[i] * k }, { y: (i: number) => speeds[i] * k }, 0)
            .fromTo(q('[data-pc-caption-drift]'), { y: 10 * k }, { y: -10 * k }, 0);
        }
      });

      return () => {
        mm.revert();
        delete root.dataset.settled;
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} data-anim-scope className={cn('group/stage @container relative aspect-[590/500]', className)}>
      {/* Dotted path between the prints */}
      <div aria-hidden className="pointer-events-none absolute" style={place(999, 226, dottedPath.width)}>
        <div data-pc-path>
          <Image src={dottedPath.src} alt="" width={dottedPath.width} height={dottedPath.height} className="h-auto w-full" />
        </div>
      </div>

      {cards.map((programme, i) => {
        const slot = SLOTS[i];
        const print = (
          <>
            <div data-pc-mask className="absolute overflow-hidden bg-ink outline outline-[0.62cqw] outline-ink" style={WINDOW}>
              <Image
                src={programme.imageUrl}
                unoptimized={isDraftFile(programme.imageUrl)}
                alt={programme.imageAlt}
                fill
                sizes="(min-width: 1024px) 14vw, (min-width: 768px) 24vw, 40vw"
                className="object-cover transition-transform duration-700 ease-(--ease-out-expo) group-data-[settled=true]/stage:group-hover/print:scale-[1.06]"
              />
            </div>
            {/* Yellow pin */}
            <span aria-hidden className="absolute left-[50.52%] top-[-0.4%] size-[5.67%] -translate-1/2 rounded-full bg-yellow" />
            <span className="absolute left-[51.5%] top-[90.8%] -translate-1/2 whitespace-nowrap font-poster text-[12.4cqw] uppercase leading-none tracking-[-0.01em] text-[#2b2a29]">
              {programme.title}
            </span>
          </>
        );
        return (
          <div
            key={programme.id}
            data-pc-slot
            className="absolute z-[1] group-data-[settled=true]/stage:has-[[data-pc-print]:hover]:z-30"
            style={slotBox(slot)}
          >
            <div data-pc-drift>
              <div data-pc-card data-anim-hide>
                <figure
                  data-pc-print
                  className={cn(
                    'group/print @container relative m-0 aspect-[194/175] bg-white [rotate:var(--r)] shadow-[0_1px_3px_rgba(23,23,23,0.16)]',
                    'transition-[rotate,scale,box-shadow] duration-500 ease-(--ease-out-expo)',
                    'group-data-[settled=true]/stage:hover:scale-[1.045] group-data-[settled=true]/stage:hover:[rotate:calc(var(--r)*0.55)] group-data-[settled=true]/stage:hover:shadow-[0_14px_30px_rgba(23,23,23,0.28)]',
                    'has-[a:focus-visible]:scale-[1.045] has-[a:focus-visible]:[rotate:calc(var(--r)*0.55)]',
                  )}
                  style={{ '--r': `${slot.angle}deg` } as CSSProperties}
                >
                  {programme.linkUrl ? (
                    <Link href={programme.linkUrl} className="absolute inset-0 block focus-visible:outline-offset-4">
                      {print}
                    </Link>
                  ) : (
                    print
                  )}
                  <figcaption className="sr-only">{programme.title}</figcaption>
                </figure>
              </div>
            </div>
          </div>
        );
      })}

      {/* Lounging mascot on the top edge */}
      <div aria-hidden className="pointer-events-none absolute z-10" style={place(1086.36, 79.49, 118.86)}>
        <div data-pc-mascot data-anim-hide>
          <Image src={mascot.src} alt={mascot.alt} width={mascot.width} height={mascot.height} sizes="(min-width: 1024px) 9vw, 30vw" className="h-auto w-full" />
        </div>
      </div>

      {/* Caption ticks + handwritten caption */}
      <svg
        aria-hidden
        focusable="false"
        viewBox={`0 0 ${CAPTION_TICKS.width} ${CAPTION_TICKS.height}`}
        className="pointer-events-none absolute overflow-visible"
        style={place(1053.2, 489.35, CAPTION_TICKS.width)}
      >
        <path data-pc-tick d={CAPTION_TICKS.yellow} fill="var(--yellow)" />
        <path data-pc-tick d={CAPTION_TICKS.ink} fill="var(--ink)" />
      </svg>
      <div className="absolute" style={place(1083, 529, 258)}>
        <div data-pc-caption-drift>
          <div data-pc-caption data-anim-hide>
            {lettering ? (
              <>
                <Image aria-hidden src={lettering.src} alt="" width={lettering.width} height={lettering.height} className="h-auto w-full" />
                <p className="sr-only">{caption}</p>
              </>
            ) : (
              <p className="text-balance font-hand text-[clamp(0.95rem,4.4cqw,1.5rem)] leading-tight font-medium italic tracking-[0.04em] text-[#474746]">{caption}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
