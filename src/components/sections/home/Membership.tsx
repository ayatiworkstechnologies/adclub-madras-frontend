'use client';

import Image from 'next/image';
import { useRef, type CSSProperties } from 'react';
import { MembershipArtworkAnimation } from '@/components/animations/MembershipArtworkAnimation';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { ArrowCta } from '@/components/ui/ArrowCta';
import { isDraftFile } from '@/lib/cms/media';
import type { EditableImage, ImageAsset, MembershipSection } from '@/types/homepage';
import { DISRUPT_HIGHLIGHT } from './membership-artwork';
import { StoryHeading } from './StoryHeading';
import { useMembershipAnimation } from './useMembershipAnimation';

/** Yellow block behind "DISRUPT,", anchored to the word's right/top edges (em of the 96px word). */
const DISRUPT_SHAPE: HighlightShape = { ...DISRUPT_HIGHLIGHT, right: -0.106, top: -0.194 };

/**
 * Blob frame on the artboard: x 1102.07, section y 174.34, 284.28 x 179.88.
 * The photograph window (the blob-shaped clip) is 1125.57 / 189.96, 236.54 x 149.22.
 */
const PHOTO_WINDOW: CSSProperties = { left: '8.266%', top: '8.683%', width: '83.207%', height: '82.955%' };

/**
 * "DON'T JUST DISRUPT, DO IT WITH DISTINCTION." — membership.
 *
 * Desktop (>=1024px) reproduces the 1440 artboard (628px tall) with `--dp`:
 * the layered paper artwork on the left (<MembershipArtworkAnimation />, its
 * own stage in %), headline, blob-framed photograph, description and the two
 * CTAs on the right. Below 1024px: heading, description, CTAs, then the
 * artwork with the photograph tucked against its lower right.
 */
export function Membership({ content }: { content: MembershipSection }) {
  const ref = useRef<HTMLElement>(null);
  useMembershipAnimation(ref);
  const art = content.decorativeAssets;
  const titleId = `${content.sectionId}-title`;

  return (
    <div className="@container relative isolate overflow-x-clip">
      <section
        ref={ref}
        id={content.sectionId}
        data-anim-scope
        aria-labelledby={titleId}
        className="relative pb-10 pt-10 [--dp:calc(min(100cqw,1440px)/1440)] sm:pb-14 sm:pt-14 lg:h-[calc(var(--dp)*628)] lg:p-0"
      >
        <div className="container-frame relative lg:h-full lg:px-0">
          {/* ---------------- Headline ---------------- */}
          <div className="relative z-10 lg:absolute lg:left-[calc(var(--dp)*666)] lg:top-[calc(var(--dp)*97.8)]">
            <StoryHeading
              id={titleId}
              text={content.headingText}
              lines={content.headingLines}
              shape={DISRUPT_SHAPE}
              outlineGap={0.01}
              // Keep the designed 83px line pitch: the oversized word must not open up its line.
              outlineClassName="max-md:block max-md:w-fit md:-mt-[0.21em]"
              className="text-[clamp(2.3rem,11vw,3.6rem)] md:text-[min(4rem,calc((100vw-2*var(--gutter))/10.4))] lg:text-[calc(var(--dp)*64)]"
            />
          </div>

          {/* ---------------- Description + CTAs ---------------- */}
          <div
            data-mb-copy
            className="relative z-10 mt-8 max-w-[36rem] md:max-w-[42rem] lg:absolute lg:left-[calc(var(--dp)*666)] lg:top-[calc(var(--dp)*361)] lg:mt-0 lg:w-[calc(var(--dp)*668)] lg:max-w-none"
          >
            <div className="space-y-[1.3em] font-display text-[1.0625rem] font-medium leading-[1.3] tracking-[0.006em] text-[#474746] lg:space-y-[calc(var(--dp)*22)] lg:text-[max(13px,calc(var(--dp)*18))] lg:leading-[1.222]">
              {content.paragraphs.map((p) => (
                <p key={p} data-mb-reveal data-anim-hide>
                  {p}
                </p>
              ))}
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-12 gap-y-6 pl-1.5 lg:mt-[calc(var(--dp)*26)] lg:flex-nowrap lg:gap-x-[max(24px,calc(var(--dp)*56))] lg:pl-0">
              <div data-mb-cta data-anim-hide className="shrink-0">
                <ArrowCta cta={content.primaryCta} frame="offset" press />
              </div>
              <div data-mb-cta data-anim-hide className="shrink-0">
                <ArrowCta cta={content.secondaryCta} frame="offset" tone="ink" press />
              </div>
            </div>
          </div>

          {/* ---------------- Artwork + photograph ---------------- */}
          <div className="relative mt-10 md:mt-16 lg:contents">
            <MembershipArtworkAnimation
              mascot={content.mascotImage}
              yellowShape={art.yellowShape}
              artworkHeading={content.artworkHeading}
              artworkHeadingLettering={art.artworkHeadingLettering}
              supportingStatement={content.supportingStatement}
              statementLettering={art.statementLettering}
              className="w-[76%] max-w-[24rem] md:w-[46%] lg:absolute lg:left-[calc(var(--dp)*104)] lg:top-[calc(var(--dp)*-12)] lg:w-[calc(var(--dp)*422)] lg:max-w-none"
            />
            <BlobPhoto
              photo={content.decorativeIllustration}
              frame={art.photoFrame}
              mask={art.photoMask}
              className="absolute bottom-[-8%] right-[-3%] z-10 w-[50%] max-w-[18rem] md:bottom-[12%] md:right-[6%] md:w-[40%] md:max-w-[20rem] lg:bottom-auto lg:right-auto lg:left-[calc(var(--dp)*1102.07)] lg:top-[calc(var(--dp)*174.34)] lg:w-[calc(var(--dp)*284.28)] lg:max-w-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

/**
 * Event photograph inside the green blob frame. Wrappers:
 * layout slot > [data-mb-illus-drift] scroll parallax > [data-mb-illus] entrance > [data-mb-illus-photo] zoom.
 */
function BlobPhoto({
  photo,
  frame,
  mask,
  className,
}: {
  photo: EditableImage;
  frame: ImageAsset;
  mask: ImageAsset;
  className?: string;
}) {
  const maskStyle: CSSProperties = {
    ...PHOTO_WINDOW,
    maskImage: `url(${mask.src})`,
    WebkitMaskImage: `url(${mask.src})`,
    maskSize: '100% 100%',
    WebkitMaskSize: '100% 100%',
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
  };
  return (
    <div className={className}>
      <div data-mb-illus-drift>
        <figure data-mb-illus data-anim-hide className="pointer-events-none relative aspect-[284.28/179.88]">
          <Image aria-hidden src={frame.src} alt="" fill className="object-fill" />
          <div className="absolute overflow-hidden" style={maskStyle}>
            <div data-mb-illus-photo className="relative size-full">
              <Image
                src={photo.imageUrl}
                unoptimized={isDraftFile(photo.imageUrl)}
                alt={photo.alt}
                aria-hidden={photo.alt ? undefined : true}
                fill
                sizes="(min-width: 1024px) 17vw, (min-width: 768px) 34vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </figure>
      </div>
    </div>
  );
}
