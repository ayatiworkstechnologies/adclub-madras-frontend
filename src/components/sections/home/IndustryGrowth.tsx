'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { ProgrammeCollageAnimation } from '@/components/animations/ProgrammeCollageAnimation';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { ArrowCta } from '@/components/ui/ArrowCta';
import { cn } from '@/lib/utils/cn';
import type { ImageAsset, IndustryGrowthSection } from '@/types/homepage';
import { ADVERTISING_HIGHLIGHT, STRIP_TAPES } from './industry-artwork';
import { StoryHeading } from './StoryHeading';
import { useIndustryGrowthAnimation } from './useIndustryGrowthAnimation';

/** Yellow block behind "ADVERTISING", anchored to the word's right/top edges (em of the 96px word). */
const ADVERTISING_SHAPE: HighlightShape = { ...ADVERTISING_HIGHLIGHT, right: -0.272, top: -0.194 };

/**
 * "GROW WITH THE ADVERTISING INDUSTRY." — community + programmes.
 *
 * Desktop (>=1024px) reproduces the 1440 artboard (628px tall) with `--dp`:
 * headline and description on the left, sitting on the diagonal green strip,
 * and the PGDAM / Elevate / Admates collage on the right
 * (<ProgrammeCollageAnimation />, its own stage in %). Below 1024px: heading,
 * description, CTA, then the collage with the strip running behind it.
 */
export function IndustryGrowth({ content }: { content: IndustryGrowthSection }) {
  const ref = useRef<HTMLElement>(null);
  useIndustryGrowthAnimation(ref);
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
        {/* Desktop strip: full width (stretches sideways past 1440). */}
        <GreenBand
          variant="desktop"
          strip={art.greenStrip}
          className="left-0 right-0 top-[calc(var(--dp)*104.1)] hidden h-[calc(var(--dp)*497.8)] lg:block"
        />

        <div className="container-frame relative lg:h-full lg:px-0">
          {/* ---------------- Headline ---------------- */}
          <div className="relative z-10 lg:absolute lg:left-[calc(var(--dp)*99)] lg:top-[calc(var(--dp)*59.8)]">
            <StoryHeading
              id={titleId}
              text={content.headingText}
              lines={content.headingLines}
              shape={ADVERTISING_SHAPE}
              outlineGap={0.1375}
              // Keep the designed 83px line pitch: the oversized word must not open up its line.
              outlineClassName="max-md:block max-md:w-fit md:-mt-[0.21em]"
              className="text-[clamp(2.3rem,11vw,3.6rem)] md:text-[min(4rem,calc((100vw-2*var(--gutter))/10.4))] lg:text-[calc(var(--dp)*64)]"
            />
          </div>

          {/* ---------------- Description + CTA ---------------- */}
          <div className="relative z-10 mt-8 max-w-[36rem] lg:absolute lg:left-[calc(var(--dp)*103)] lg:top-[calc(var(--dp)*338)] lg:mt-0 lg:w-[calc(var(--dp)*542)] lg:max-w-none">
            <p
              data-ig-reveal
              data-anim-hide
              className="font-display text-[1.0625rem] font-medium leading-[1.3] tracking-[0.006em] text-[#474746] lg:text-[max(13px,calc(var(--dp)*18))] lg:leading-[1.222] lg:text-[#fff9f4]"
            >
              {content.description}
            </p>
            <div data-ig-reveal data-anim-hide className="mt-9 lg:mt-[calc(var(--dp)*26)]">
              <ArrowCta cta={{ label: content.ctaLabel, href: content.ctaUrl }} frame="offset" press />
            </div>
          </div>

          {/* ---------------- Programme collage ---------------- */}
          <div className="relative -mx-[calc(var(--gutter)*0.6)] mt-10 max-w-[40rem] md:mx-auto md:mt-16 lg:absolute lg:left-[calc(var(--dp)*760)] lg:top-[calc(var(--dp)*60)] lg:mx-0 lg:mt-0 lg:w-[calc(var(--dp)*590)] lg:max-w-none">
            {/* Compact strip: full-bleed, running diagonally behind the prints. */}
            <GreenBand
              variant="compact"
              strip={art.greenStrip}
              className="left-1/2 top-[20%] h-[58%] w-screen -translate-x-1/2 lg:hidden"
            />
            <ProgrammeCollageAnimation
              programmes={content.programmes}
              mascot={art.mascot}
              dottedPath={art.dottedPath}
              caption={content.decorativeCaption}
              captionLettering={art.captionLettering}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

/** Rough-edged diagonal green strip with its translucent checker tapes. */
function GreenBand({ strip, variant, className }: { strip: ImageAsset; variant: 'desktop' | 'compact'; className?: string }) {
  return (
    <div aria-hidden data-ig-band={variant} className={cn('pointer-events-none absolute', className)}>
      <div data-ig-strip data-anim-hide className="absolute inset-0 overflow-hidden">
        <Image src={strip.src} alt="" fill sizes="100vw" className="object-fill" />
        <svg
          data-ig-tapes
          focusable="false"
          viewBox={`0 0 ${STRIP_TAPES.width} ${STRIP_TAPES.height}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
        >
          {STRIP_TAPES.columns.map((d) => (
            <path key={d} data-ig-tape d={d} fill="#fff" fillOpacity={STRIP_TAPES.opacity} />
          ))}
        </svg>
      </div>
    </div>
  );
}
