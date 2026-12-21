'use client';

import { useId, useRef, type CSSProperties } from 'react';
import { getImageProps } from 'next/image';
import { MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { isDraftFile } from '@/lib/cms/media';
import { cn } from '@/lib/utils/cn';
import type { ImageAsset } from '@/types/homepage';
import { ORGANIC_FRAME as F } from './legacy-artwork';

/** Max pointer drift of the photo inside its window, in design px. */
const DRIFT = 7;

/**
 * Photograph inside the irregular green frame, clipped by the organic window
 * from the design. Layers (all one inline SVG so the clip scales exactly):
 *   [data-op-frame]   green blob (stays still on hover)
 *   [data-op-clip]    window path inside <clipPath> (grown for the reveal)
 *   [data-op-enter]   photo entrance transform
 *   [data-op-hover]   photo hover/pointer transform
 *   [data-op-rim]     pale keyline
 *
 * Hover (fine pointer + motion only): the photo eases to 1.05 and drifts up
 * to ~7px with the cursor; it settles back when the cursor leaves.
 */
export function OrganicPhoto({ photo, className, style }: { photo: ImageAsset; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const clipId = `op-clip-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;

  useGSAP(
    () => {
      const root = ref.current;
      const hover = root?.querySelector('[data-op-hover]');
      if (!root || !hover) return;
      const mm = gsap.matchMedia();
      mm.add(`${MEDIA.motion} and ${MEDIA.finePointer}`, () => {
        const origin = `${F.centre.x} ${F.centre.y}`;
        gsap.set(hover, { svgOrigin: origin });
        const xTo = gsap.quickTo(hover, 'x', { duration: 0.6, ease: 'power3.out' });
        const yTo = gsap.quickTo(hover, 'y', { duration: 0.6, ease: 'power3.out' });

        const onEnter = () => gsap.to(hover, { scale: 1.05, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
        const onMove = (e: PointerEvent) => {
          const r = root.getBoundingClientRect();
          xTo(((e.clientX - r.left) / r.width - 0.5) * 2 * DRIFT);
          yTo(((e.clientY - r.top) / r.height - 0.5) * 2 * DRIFT);
        };
        const onLeave = () => {
          gsap.to(hover, { scale: 1, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
          xTo(0);
          yTo(0);
        };
        root.addEventListener('pointerenter', onEnter);
        root.addEventListener('pointermove', onMove);
        root.addEventListener('pointerleave', onLeave);
        return () => {
          root.removeEventListener('pointerenter', onEnter);
          root.removeEventListener('pointermove', onMove);
          root.removeEventListener('pointerleave', onLeave);
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  // An SVG <image> takes one address, so it gets the optimised copy for a sharp 2x display
  // (the photo is never wider than about 480px) rather than the full-size upload.
  const href = isDraftFile(photo.src) ? photo.src : getImageProps({ src: photo.src, alt: '', width: 480, height: Math.round((480 * F.image.height) / F.image.width) }).props.src;

  return (
    <div ref={ref} data-organic-photo className={cn('relative', className)} style={style}>
      <svg
        viewBox={`0 0 ${F.width} ${F.height}`}
        role="img"
        aria-label={photo.alt}
        className="block h-auto w-full overflow-visible"
      >
        <defs>
          <clipPath id={clipId}>
            <path data-op-clip d={F.window} />
          </clipPath>
        </defs>
        <path data-op-frame data-anim-hide d={F.frame} fill={F.fill} />
        <g clipPath={`url(#${clipId})`}>
          <g data-op-enter>
            <g data-op-hover>
              <image
                href={href}
                x={F.image.x}
                y={F.image.y}
                width={F.image.width}
                height={F.image.height}
                preserveAspectRatio="xMidYMid slice"
              />
            </g>
          </g>
        </g>
        <path data-op-rim data-anim-hide d={F.rim} fill="none" stroke="white" strokeOpacity={0.47} strokeWidth={3} />
      </svg>
    </div>
  );
}
