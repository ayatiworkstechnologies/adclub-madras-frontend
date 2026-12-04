'use client';

import Image from 'next/image';
import { useRef, type CSSProperties } from 'react';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { ArrowCta } from '@/components/ui/ArrowCta';
import type { GallerySection } from '@/types/homepage';
import { GalleryPhoto } from './GalleryPhoto';
import { StoryHeading } from './StoryHeading';
import { GALLERY_ART, GALLERY_BACKDROP, GALLERY_CTA, GALLERY_GREEN, GALLERY_HIGHLIGHT, GALLERY_SECTION_HEIGHT, GALLERY_SLOTS } from './gallery-artwork';
import { useGalleryAnimation } from './useGalleryAnimation';

/** Yellow block behind "GALLERY", anchored to the word's right/top edges (em of the 96px word). */
const GALLERY_SHAPE: HighlightShape = { ...GALLERY_HIGHLIGHT, right: -0.123, top: -0.194 };

const dp = (value: number) => `calc(var(--dp) * ${value})`;
const artLeft = (x: number) => `calc(50% + var(--dp) * ${x - 720})`;

/**
 * "DISCOVER OUR GALLERY MOMENTS." — vintage prints in torn cream frames on a
 * green ink oval.
 *
 * Desktop (>=1024px) reproduces the approved 1440 artboard (1041px tall) with
 * `--dp`: white headline with the camera mascot, centred description, the
 * eleven-print collage, the two squiggles and the yellow "View All" button.
 * Below 1024px the oval becomes a rounded green panel holding the headline,
 * the description, a staggered two/three-column scrapbook of tilted prints,
 * then the button.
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
        className="relative px-3 py-10 [--dp:calc(min(100cqw,1440px)/1440)] sm:px-5 lg:h-(--gl-h) lg:p-0"
        style={{ '--gl-h': dp(GALLERY_SECTION_HEIGHT) } as CSSProperties}
      >
        {/* ---------------- Backdrop: oval on desktop, rounded panel below ---------------- */}
        <div aria-hidden className="absolute inset-x-3 inset-y-4 rounded-[2.5rem] sm:inset-x-5 sm:rounded-[4rem] lg:hidden" style={{ background: GALLERY_GREEN }} />
        <Image
          aria-hidden
          src={art.backdrop.src}
          alt=""
          width={art.backdrop.width}
          height={art.backdrop.height}
          sizes="(min-width: 1440px) 1440px, 100vw"
          className="pointer-events-none absolute hidden max-w-none lg:block"
          style={{ left: artLeft(GALLERY_BACKDROP.x), top: dp(GALLERY_BACKDROP.y), width: dp(GALLERY_BACKDROP.width), height: dp(GALLERY_BACKDROP.height) }}
        />

        {/* ---------------- Squiggles (desktop) ---------------- */}
        {(['squiggleLeft', 'squiggleRight'] as const).map((key, i) => (
          <div
            key={key}
            aria-hidden
            data-gl-depth={i ? 5 : 3}
            className="pointer-events-none absolute hidden opacity-[0.62] lg:block"
            style={{ left: artLeft(GALLERY_ART[key].x), top: dp(GALLERY_ART[key].y), width: dp(GALLERY_ART[key].width) }}
          >
            <div data-gl-squiggle data-anim-hide>
              <Image src={art[key].src} alt="" width={art[key].width} height={art[key].height} unoptimized className="block h-auto w-full" />
            </div>
          </div>
        ))}

        <div className="container-frame relative px-5 pb-6 pt-10 sm:px-10 sm:pt-14 lg:static lg:h-full lg:p-0">
          {/* ---------------- Headline ---------------- */}
          <div className="relative z-10 pt-16 text-[clamp(2.3rem,11vw,3.6rem)] sm:pt-0 md:text-[min(4rem,calc((100vw-2*var(--gutter))/11))] lg:absolute lg:left-[calc(50%+var(--dp)*-365.8)] lg:top-[calc(var(--dp)*144.7)] lg:pt-0 lg:text-[calc(var(--dp)*66)]">
            <StoryHeading
              id={titleId}
              text={content.heading}
              lines={content.headingLines}
              shape={GALLERY_SHAPE}
              outlineGap={0.21}
              // Heavier hollow italic with an ivory outline on the green oval.
              outlineClassName="font-extrabold max-md:block max-md:w-fit md:-mt-[0.21em] [&_[data-outline-word]]:[-webkit-text-stroke-color:var(--ivory)]"
              className="relative text-[1em] text-ivory lg:leading-[1.624] lg:[&>[data-story-mask]:last-child]:pl-[3.426em]"
            />
          </div>

          {/* ---------------- Description (+ mascot) ---------------- */}
          <div className="mt-6 sm:flex sm:items-center sm:gap-8 lg:mt-0 lg:block">
            <p
              data-gl-reveal
              data-anim-hide
              className="relative z-10 max-w-[36rem] font-display text-[1.125rem] font-semibold leading-[1.3] text-ivory sm:flex-1 lg:absolute lg:left-[calc(50%+var(--dp)*-365.3)] lg:top-[calc(var(--dp)*357)] lg:mt-0 lg:w-[calc(var(--dp)*660)] lg:max-w-none lg:text-center lg:text-[max(14px,calc(var(--dp)*21))] lg:leading-[1.3]"
            >
              {content.description}
            </p>
            {/* Mascot: top-right on phones, beside the description on tablets, artboard spot on desktop. */}
            <div
              aria-hidden
              data-gl-depth={6}
              className="pointer-events-none absolute right-5 top-6 w-[clamp(4.5rem,18vw,6.5rem)] sm:static sm:order-last sm:w-28 sm:shrink-0 lg:absolute lg:right-auto lg:left-(--gl-mx) lg:top-(--gl-my) lg:w-(--gl-mw)"
              style={{ '--gl-mx': artLeft(GALLERY_ART.mascot.x), '--gl-my': dp(GALLERY_ART.mascot.y), '--gl-mw': dp(GALLERY_ART.mascot.width) } as CSSProperties}
            >
              <div data-gl-mascot data-anim-hide>
                <Image src={art.mascot.src} alt="" width={art.mascot.width} height={art.mascot.height} sizes="160px" className="h-auto w-full" />
              </div>
            </div>
          </div>

          {/* ---------------- Photographs ---------------- */}
          <ul
            data-gl-photos
            aria-label="Gallery highlights"
            className="relative z-10 mt-10 grid grid-cols-2 items-center gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-8 lg:static lg:mt-0 lg:block"
          >
            {images.map((image, i) => (
              <GalleryPhoto key={image.id} image={image} slot={GALLERY_SLOTS[i]} index={i} />
            ))}
          </ul>

          {/* ---------------- View All ---------------- */}
          <div
            data-gl-cta
            data-anim-hide
            className="relative z-20 mt-12 flex justify-end pr-2 lg:absolute lg:left-(--gl-cx) lg:top-(--gl-cy) lg:mt-0 lg:block lg:pr-0"
            style={{ '--gl-cx': artLeft(GALLERY_CTA.x), '--gl-cy': dp(GALLERY_CTA.y) } as CSSProperties}
          >
            <ArrowCta cta={{ label: content.ctaLabel, href: content.ctaUrl }} frame="offset" press />
          </div>
        </div>
      </section>
    </div>
  );
}
