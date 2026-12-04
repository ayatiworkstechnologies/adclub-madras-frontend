'use client';

import Image from 'next/image';
import { useRef, type CSSProperties } from 'react';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { ArrowCta } from '@/components/ui/ArrowCta';
import type { GallerySection } from '@/types/homepage';
import { GalleryPhoto } from './GalleryPhoto';
import { StoryHeading } from './StoryHeading';
import {
  GALLERY_BLOB,
  GALLERY_BLOB_PATH,
  GALLERY_CORNER_ARM,
  GALLERY_CORNERS,
  GALLERY_CTA,
  GALLERY_HIGHLIGHT,
  GALLERY_HUMP,
  GALLERY_MARK,
  GALLERY_MASCOT,
  GALLERY_SAGE,
  GALLERY_SECTION_HEIGHT,
  GALLERY_SLOTS,
  GALLERY_STARS,
} from './gallery-artwork';
import { useGalleryAnimation } from './useGalleryAnimation';

/** Ivory block behind "GALLERY", anchored to the word's right/top edges (em of the 96px word). */
const GALLERY_SHAPE: HighlightShape = { ...GALLERY_HIGHLIGHT, right: -0.123, top: -0.194 };

const dp = (value: number) => `calc(var(--dp) * ${value})`;
const artLeft = (x: number) => `calc(50% + var(--dp) * ${x - 720})`;

/**
 * "DISCOVER OUR GALLERY MOMENTS." — vintage prints in torn ink frames on a
 * yellow camera-shaped panel.
 *
 * Desktop (>=1024px) reproduces the approved 1440 artboard with `--dp`: the
 * yellow panel with the camera mascot on its hump, the centred headline and
 * description, the eleven-print
 * collage spilling over its bottom edge, sage starbursts and corner marks on
 * the paper, and the yellow "View All" button centred below. Below 1024px the
 * panel becomes a rounded yellow card holding the headline, description and a
 * staggered two/three-column scrapbook, with the button underneath.
 */
export function Gallery({ content }: { content: GallerySection }) {
  const ref = useRef<HTMLElement>(null);
  useGalleryAnimation(ref);
  const art = content.decorativeAssets;
  const titleId = `${content.sectionId}-title`;
  const images = content.images.slice(0, GALLERY_SLOTS.length);

  return (
    <div className="@container relative isolate overflow-x-clip">
      <section
        ref={ref}
        id={content.sectionId}
        data-anim-scope
        aria-labelledby={titleId}
        className="relative pb-10 pt-10 [--dp:calc(min(100cqw,1440px)/1440)] sm:pb-14 sm:pt-14 lg:h-(--gl-h) lg:p-0"
        style={{ '--gl-h': dp(GALLERY_SECTION_HEIGHT) } as CSSProperties}
      >
        {/* ---------------- Paper decorations (desktop) ---------------- */}
        {GALLERY_STARS.map((star, i) => (
          <div
            key={i}
            aria-hidden
            data-gl-depth={star.depth}
            className="pointer-events-none absolute hidden lg:block"
            style={{ left: artLeft(star.cx - star.r), top: dp(star.cy - star.r), width: dp(star.r * 2), height: dp(star.r * 2) }}
          >
            <svg data-gl-star data-anim-hide viewBox="-1 -1 2 2" focusable="false" className="block size-full overflow-visible">
              <path d={star.d} fill={GALLERY_SAGE} />
            </svg>
          </div>
        ))}
        {GALLERY_CORNERS.map((c, i) => (
          <svg
            key={i}
            aria-hidden
            data-gl-mark
            data-anim-hide
            focusable="false"
            viewBox={`0 0 ${GALLERY_CORNER_ARM} ${GALLERY_CORNER_ARM}`}
            className="pointer-events-none absolute hidden overflow-visible lg:block"
            style={{
              left: artLeft(c.dx > 0 ? c.x : c.x - GALLERY_CORNER_ARM),
              top: dp(c.dy > 0 ? c.y : c.y - GALLERY_CORNER_ARM),
              width: dp(GALLERY_CORNER_ARM),
              height: dp(GALLERY_CORNER_ARM),
            }}
          >
            <path
              d={c.dx > 0 ? `M${GALLERY_CORNER_ARM} 0H0V${GALLERY_CORNER_ARM}` : `M0 ${GALLERY_CORNER_ARM}H${GALLERY_CORNER_ARM}V0`}
              fill="none"
              stroke={GALLERY_MARK}
              strokeWidth={3}
            />
          </svg>
        ))}

        {/* Two starbursts peeking from behind the card below 1024px. */}
        {[GALLERY_STARS[1], GALLERY_STARS[4]].map((star, i) => (
          <svg
            key={i}
            aria-hidden
            data-gl-star
            data-anim-hide
            viewBox="-1 -1 2 2"
            focusable="false"
            className={
              i
                ? 'pointer-events-none absolute -left-10 top-[58%] w-32 sm:w-44 lg:hidden'
                : 'pointer-events-none absolute -right-12 top-2 w-36 sm:w-52 lg:hidden'
            }
          >
            <path d={star.d} fill={GALLERY_SAGE} />
          </svg>
        ))}

        {/* ---------------- Yellow camera panel (desktop) ---------------- */}
        <div
          aria-hidden
          className="pointer-events-none absolute hidden lg:block"
          style={{ left: artLeft(GALLERY_BLOB.x), top: dp(GALLERY_BLOB.y), width: dp(GALLERY_BLOB.width), height: dp(GALLERY_BLOB.height) }}
        >
          <svg
            data-gl-blob
            data-anim-hide
            viewBox={`0 0 ${GALLERY_BLOB.width} ${GALLERY_BLOB.height}`}
            preserveAspectRatio="none"
            focusable="false"
            className="block size-full"
          >
            <path d={GALLERY_BLOB_PATH} fill="var(--yellow)" />
          </svg>
        </div>

        <div className="container-frame relative lg:static lg:h-full lg:px-0">
          {/* Camera-shaped yellow card below 1024px (rounded body + the panel's hump); on desktop its children sit on the artboard. */}
          <div className="relative mt-10 rounded-[2rem] bg-yellow px-4 pb-8 pt-4 sm:mt-14 sm:rounded-[3rem] sm:px-10 sm:pb-12 lg:static lg:mt-0 lg:rounded-none lg:bg-transparent lg:p-0">
            <svg
              aria-hidden
              focusable="false"
              viewBox={GALLERY_HUMP.viewBox}
              preserveAspectRatio="none"
              className="pointer-events-none absolute bottom-[calc(100%-1px)] left-1/2 h-[clamp(2.75rem,12vw,4.25rem)] w-[72%] -translate-x-1/2 lg:hidden"
            >
              <path d={GALLERY_HUMP.d} fill="var(--yellow)" />
            </svg>
            {/* ---------------- Mascot: top of the card below 1024px, on the panel's hump on desktop ---------------- */}
            <div
              aria-hidden
              data-gl-depth={2}
              className="pointer-events-none relative z-10 mx-auto -mt-12 mb-3 w-24 sm:-mt-16 sm:w-28 lg:absolute lg:left-(--gl-mx) lg:top-(--gl-my) lg:m-0 lg:w-(--gl-mw)"
              style={{ '--gl-mx': artLeft(GALLERY_MASCOT.x), '--gl-my': dp(GALLERY_MASCOT.y), '--gl-mw': dp(GALLERY_MASCOT.width) } as CSSProperties}
            >
              <div data-gl-mascot data-anim-hide>
                <Image src={art.mascot.src} alt="" width={art.mascot.width} height={art.mascot.height} sizes="120px" className="h-auto w-full" />
              </div>
            </div>

            {/* ---------------- Headline ---------------- */}
            <div
              className="relative z-10 text-center text-[clamp(2.3rem,11vw,3.6rem)] [--outline-highlight-fill:#fffae5] md:text-[min(4rem,calc((100vw-2*var(--gutter))/13.5))] lg:absolute lg:left-(--gl-hx) lg:top-[calc(var(--dp)*213)] lg:w-(--gl-hw) lg:text-[calc(var(--dp)*63)]"
              style={{ '--gl-hx': artLeft(GALLERY_BLOB.x), '--gl-hw': dp(GALLERY_BLOB.width) } as CSSProperties}
            >
              <StoryHeading
                id={titleId}
                text={content.heading}
                lines={content.headingLines}
                shape={GALLERY_SHAPE}
                outlineGap={0.21}
                // Heavier hollow italic, ink on the yellow panel as in the approved artboard.
                outlineClassName="font-extrabold max-md:mx-auto! max-md:block max-md:w-fit md:-mt-[0.21em]"
                className="relative text-[1em] text-ink lg:leading-[1.74]"
              />
            </div>

            {/* ---------------- Description ---------------- */}
            <p
              data-gl-reveal
              data-anim-hide
              className="relative z-10 mx-auto mt-6 max-w-[36rem] text-center font-display text-[1.0625rem] font-semibold leading-[1.3] text-ink lg:absolute lg:left-[calc(50%+var(--dp)*-310)] lg:top-[calc(var(--dp)*435)] lg:mt-0 lg:w-[calc(var(--dp)*595)] lg:max-w-none lg:text-[max(13px,calc(var(--dp)*16))] lg:leading-[1.35]"
            >
              {content.description}
            </p>

            {/* ---------------- Photographs ---------------- */}
            <ul
              data-gl-photos
              aria-label="Gallery highlights"
              className="relative z-10 mt-8 columns-2 gap-3 sm:columns-3 sm:gap-4 md:mt-10 md:aspect-[752.85/392] md:columns-auto lg:static lg:mt-0 lg:block lg:aspect-auto"
            >
              {images.map((image, i) => (
                <GalleryPhoto key={image.id} image={image} slot={GALLERY_SLOTS[i]} index={i} />
              ))}
            </ul>
          </div>

          {/* ---------------- View All ---------------- */}
          <div
            data-gl-cta
            data-anim-hide
            className="relative z-20 mt-8 flex justify-center sm:mt-10 lg:absolute lg:left-(--gl-cx) lg:top-(--gl-cy) lg:mt-0 lg:block"
            style={{ '--gl-cx': artLeft(GALLERY_CTA.x), '--gl-cy': dp(GALLERY_CTA.y) } as CSSProperties}
          >
            <ArrowCta cta={{ label: content.ctaLabel, href: content.ctaUrl }} frame="offset" press />
          </div>
        </div>
      </section>
    </div>
  );
}
