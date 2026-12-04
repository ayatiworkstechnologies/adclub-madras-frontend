'use client';

import Image from 'next/image';
import { useRef, type CSSProperties } from 'react';
import { FRONT_PAPER, MEMBERSHIP_ART, MEMBERSHIP_DOTS, REAR_PAPER } from '@/components/sections/home/membership-artwork';
import { cn } from '@/lib/utils/cn';
import type { EditableImage, ImageAsset, LetteringAsset } from '@/types/homepage';
import { MEDIA, gsap, useGSAP } from './gsap';

/** Place a layer inside the 422 x 547 artwork box (design px -> %). */
const place = (x: number, y: number, w: number): CSSProperties => ({
  left: `${(x / MEMBERSHIP_ART.width) * 100}%`,
  top: `${(y / MEMBERSHIP_ART.height) * 100}%`,
  width: `${(w / MEMBERSHIP_ART.width) * 100}%`,
});
/** Disc and mascot share one box (same crop of the original sticker artwork). */
const STICKER = place(209.19, 37.06, 187.46);
const STATEMENT = place(80, 304, 240);
const MOTTO = place(34, 206, 234);
const VIEWBOX = `0 0 ${MEMBERSHIP_ART.width} ${MEMBERSHIP_ART.height}`;

/** Pointer-parallax depth (px at full deflection) per layer; text rides with the paper it is printed on. */
const DEPTH = { rear: 4, front: 6, disc: 5, mascot: 8 } as const;

/**
 * Left-hand "INSPIRE. EDUCATE. ENGAGE." paper artwork, assembled like stickers
 * being laid on the page. Scroll-driven (scrubbed, reversible, no pinning):
 *
 *   0-38%   rear light-green paper slides in from the left, rotating to rest
 *  10-48%   foreground speech-bubble paper rises in on its own path
 *  18-60%   paper-cut dots pop on
 *  28-58%   yellow disc grows from 0.72 and turns into place
 *  30-56%   "INSPIRE. EDUCATE. ENGAGE." wipes in left to right
 *  38-78%   mascot sticker drops in from the upper left (0.85 -> 1, small turn), no overshoot
 *  52-82%   handwritten statement is revealed line by line (top-down mask)
 *  82-100%  holds the exact reference composition
 *
 * Desktop: the section is the trigger, `top 90%` -> `bottom 85%`. Smaller
 * screens: the artwork itself, with shorter distances. After the artwork has
 * settled, fine pointers on desktop get a 4-8px depth parallax per layer
 * (quickTo, no React state). Reduced motion: the final composition.
 *
 * Wrappers keep layout, pointer and scroll motion apart:
 *   layout box (%)  >  [data-ma-depth] pointer  >  [data-ma-*] scroll timeline
 */
export function MembershipArtworkAnimation({
  mascot,
  yellowShape,
  artworkHeading,
  artworkHeadingLettering,
  supportingStatement,
  statementLettering,
  className,
}: {
  mascot: EditableImage;
  yellowShape: ImageAsset;
  artworkHeading: string;
  artworkHeadingLettering?: LetteringAsset;
  supportingStatement: string;
  statementLettering?: LetteringAsset;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Original lettering only while the copy still matches it; edited copy falls back to live text.
  const motto = artworkHeadingLettering?.text === artworkHeading ? artworkHeadingLettering : undefined;
  const statement = statementLettering?.text === supportingStatement ? statementLettering : undefined;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      let settled = false;

      mm.add({ motion: MEDIA.motion, desktop: MEDIA.desktop, tablet: '(min-width: 768px)' }, (ctx) => {
        const { motion, desktop, tablet } = ctx.conditions as Record<string, boolean>;
        if (!motion) {
          settled = true;
          root.classList.add('is-anim-ready');
          return;
        }
        const k = desktop ? 1 : tablet ? 0.75 : 0.55;
        const rear = q('[data-ma-rear]');
        const front = q('[data-ma-front]');
        const dots = q('[data-ma-dot]');
        const disc = q('[data-ma-disc]');
        const mascotEl = q('[data-ma-mascot]');
        const mottoEl = q('[data-ma-motto]');
        const statementEl = q('[data-ma-statement]');

        gsap.set(rear, { x: 0, y: 0, xPercent: -22 * k, yPercent: 3 * k, rotation: -7 * k, autoAlpha: 0, transformOrigin: '30% 60%' });
        gsap.set(front, { x: 0, y: 0, xPercent: -8 * k, yPercent: 14 * k, rotation: 6 * k, autoAlpha: 0, transformOrigin: '45% 85%' });
        gsap.set(dots, { scale: 0, transformOrigin: '50% 50%' });
        gsap.set(disc, { scale: 0.72, rotation: -14 * k, autoAlpha: 0, transformOrigin: '50% 70%' });
        gsap.set(mascotEl, {
          xPercent: -26 * k,
          yPercent: -30 * k,
          rotation: -11 * k,
          scale: 0.85,
          autoAlpha: 0,
          transformOrigin: '50% 80%',
          force3D: true,
        });
        gsap.set(mottoEl, { clipPath: 'inset(-30% 100% -30% -4%)' });
        gsap.set(statementEl, { clipPath: 'inset(-6% -6% 100% -6%)' });
        root.classList.add('is-anim-ready');

        const section = root.closest('section') ?? root;
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              ...(desktop
                ? { trigger: section, start: 'top 90%', end: 'bottom 85%' }
                : { trigger: root, start: 'top 92%', end: 'bottom 62%' }),
              scrub: 1,
              invalidateOnRefresh: true,
              // Pointer parallax only once the artwork has assembled.
              onUpdate: (self) => {
                settled = self.progress > 0.8;
              },
            },
          })
          // Phase 1: paper assembly
          .to(rear, { autoAlpha: 1, duration: 0.08 }, 0)
          .to(rear, { xPercent: 0, yPercent: 0, rotation: 0, duration: 0.38, ease: 'power2.out' }, 0)
          .to(front, { autoAlpha: 1, duration: 0.08 }, 0.1)
          .to(front, { xPercent: 0, yPercent: 0, rotation: 0, duration: 0.38, ease: 'power2.out' }, 0.1)
          .to(dots, { scale: 1, duration: 0.14, stagger: 0.07, ease: 'power2.out' }, 0.18)
          // Phase 2: disc, then the mascot sticker lands on it
          .to(disc, { autoAlpha: 1, duration: 0.06 }, 0.28)
          .to(disc, { scale: 1, rotation: 0, duration: 0.3, ease: 'power2.out' }, 0.28)
          .to(mascotEl, { autoAlpha: 1, duration: 0.08 }, 0.38)
          .to(mascotEl, { xPercent: 0, yPercent: 0, rotation: 0, scale: 1, duration: 0.4, ease: 'power3.out' }, 0.38)
          // Phase 3: typography
          .to(mottoEl, { clipPath: 'inset(-30% -4% -30% -4%)', duration: 0.26, ease: 'power1.inOut' }, 0.3)
          .to(statementEl, { clipPath: 'inset(-6% -6% -6% -6%)', duration: 0.3 }, 0.52)
          // Phase 4: hold the reference composition
          .to({}, { duration: 0.18 }, 0.82);
      });

      // Depth parallax once assembled: fine pointers on desktop only.
      mm.add(`${MEDIA.motion} and ${MEDIA.finePointer} and ${MEDIA.desktop}`, () => {
        const section = root.closest('section');
        if (!section) return;
        const layers = q('[data-ma-depth]').map((el) => {
          const depth = Number((el as HTMLElement).dataset.maDepth) || 0;
          return {
            depth,
            x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
            y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3.out' }),
          };
        });
        const moveTo = (nx: number, ny: number) => {
          for (const l of layers) {
            l.x(nx * l.depth);
            l.y(ny * l.depth);
          }
        };

        const onMove = (e: PointerEvent) => {
          if (!settled) return moveTo(0, 0);
          const r = root.getBoundingClientRect();
          const nx = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2));
          const ny = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2));
          moveTo(nx, ny);
        };
        const onLeave = () => moveTo(0, 0);
        section.addEventListener('pointermove', onMove);
        section.addEventListener('pointerleave', onLeave);
        return () => {
          section.removeEventListener('pointermove', onMove);
          section.removeEventListener('pointerleave', onLeave);
          gsap.set(q('[data-ma-depth]'), { clearProps: 'transform' });
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} data-anim-scope className={cn('@container pointer-events-none relative aspect-[422/547]', className)}>
      {/* Rear paper (with its dark fold) */}
      <div aria-hidden data-ma-depth={DEPTH.rear} className="absolute inset-0">
        <svg data-ma-rear data-anim-hide viewBox={VIEWBOX} focusable="false" className="block size-full overflow-visible">
          <path d={REAR_PAPER.d} fill={REAR_PAPER.fill} />
          <path d={REAR_PAPER.fold} fill={REAR_PAPER.foldFill} />
        </svg>
      </div>

      {/* Foreground speech-bubble paper */}
      <div aria-hidden data-ma-depth={DEPTH.front} className="absolute inset-0">
        <svg data-ma-front data-anim-hide viewBox={VIEWBOX} focusable="false" className="block size-full overflow-visible">
          <path d={FRONT_PAPER.d} fill={FRONT_PAPER.fill} />
        </svg>
      </div>

      {/* Dots behind the mascot */}
      <svg aria-hidden viewBox={VIEWBOX} focusable="false" className="absolute inset-0 block size-full overflow-visible">
        {MEMBERSHIP_DOTS.slice(0, -1).map((d) => (
          <circle key={`${d.cx}-${d.cy}`} data-ma-dot data-anim-hide cx={d.cx} cy={d.cy} r={d.r} fill={d.fill} className="[transform-box:fill-box]" />
        ))}
      </svg>

      {/* Yellow disc */}
      <div aria-hidden className="absolute" style={STICKER}>
        <div data-ma-depth={DEPTH.disc}>
          <div data-ma-disc data-anim-hide>
            <Image
              src={yellowShape.src}
              alt=""
              width={yellowShape.width}
              height={yellowShape.height}
              sizes="(min-width: 1024px) 14vw, (min-width: 768px) 20vw, 36vw"
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>

      {/* Mascot sticker */}
      <div className="absolute" style={STICKER}>
        <div data-ma-depth={DEPTH.mascot}>
          <div data-ma-mascot data-anim-hide>
            <Image
              src={mascot.imageUrl}
              alt={mascot.alt}
              aria-hidden={mascot.alt ? undefined : true}
              width={mascot.width}
              height={mascot.height}
              sizes="(min-width: 1024px) 14vw, (min-width: 768px) 20vw, 36vw"
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>

      {/* Handwritten statement, printed on the foreground paper */}
      <div className="absolute" style={STATEMENT}>
        <div data-ma-depth={DEPTH.front}>
          <div data-ma-statement data-anim-hide>
            {statement ? (
              <>
                <Image aria-hidden src={statement.src} alt="" width={statement.width} height={statement.height} className="h-auto w-full" />
                <p className="sr-only">{supportingStatement}</p>
              </>
            ) : (
              <p className="font-hand text-[5.7cqw] font-medium leading-[1.25] tracking-[0.04em] text-white">{supportingStatement}</p>
            )}
          </div>
        </div>
      </div>

      {/* "INSPIRE. EDUCATE. ENGAGE." — hollow lettering across the rear paper and the disc */}
      <div className="absolute" style={MOTTO}>
        <div data-ma-depth={DEPTH.rear}>
          <div data-ma-motto data-anim-hide>
            {motto ? (
              <>
                <Image aria-hidden src={motto.src} alt="" width={motto.width} height={motto.height} className="h-auto w-full" />
                <p className="sr-only">{artworkHeading}</p>
              </>
            ) : (
              <p className="whitespace-nowrap font-display text-[5.7cqw] font-bold uppercase italic leading-none tracking-[0.016em] text-transparent [-webkit-text-stroke:max(1px,0.35cqw)_var(--ink)]">
                {artworkHeading}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Dot above everything */}
      <svg aria-hidden viewBox={VIEWBOX} focusable="false" className="absolute inset-0 block size-full overflow-visible">
        {MEMBERSHIP_DOTS.slice(-1).map((d) => (
          <circle key={`${d.cx}-${d.cy}`} data-ma-dot data-anim-hide cx={d.cx} cy={d.cy} r={d.r} fill={d.fill} className="[transform-box:fill-box]" />
        ))}
      </svg>
    </div>
  );
}
