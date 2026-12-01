'use client';

import { useRef } from 'react';
import type { HeroContent } from '@/types/homepage';
import { HeroHeading } from './HeroHeading';
import { HeroCollage } from './HeroCollage';
import { useHeroAnimation } from './useHeroAnimation';

/**
 * Home hero: "70+ YEARS YOUNG, STILL AHEAD OF THE AD GAME."
 *
 * Desktop (>=1024px) reproduces the 1440 artboard composition using `--dp`
 * (one design pixel = min(section width, 1440px) / 1440). Tablet and mobile
 * stack the copy above the collage.
 *
 * Wrapper convention for animated decor: [data-parallax] > [data-mouse] >
 * [data-float] > element, so scroll, pointer and idle motion never fight over
 * the same transform.
 */
export function HomeHero({ content }: { content: HeroContent }) {
  const ref = useRef<HTMLElement>(null);
  useHeroAnimation(ref);

  return (
    <section
      ref={ref}
      data-anim-scope
      aria-labelledby="home-hero-title"
      className="@container relative isolate overflow-hidden"
    >
      <div className="relative [--dp:calc(min(100cqw,1440px)/1440)] lg:min-h-[calc(var(--dp)*644)]">
        {/* Green sun peeking from under the header */}
        <div
          aria-hidden
          data-parallax="circle"
          className="pointer-events-none absolute -top-[34vw] right-[-10vw] -z-10 size-[56vw] sm:right-[8vw] sm:size-[44vw] sm:-top-[30vw] lg:-top-[calc(var(--dp)*376)] lg:right-[calc(var(--dp)*270)] lg:size-[calc(var(--dp)*444)]"
        >
          <div data-mouse="circle" className="size-full">
            <div data-float="circle" className="size-full">
              <div
                data-hero-circle
                data-anim-hide
                className="size-full rounded-full bg-[linear-gradient(170deg,#239f73_0%,#279a72_55%,#2f8d6c_100%)]"
              />
            </div>
          </div>
        </div>

        {/* Copy */}
        <div className="container-frame relative z-10 pt-10 sm:pt-14 lg:px-0 lg:pt-0">
          <div data-parallax="text" className="lg:absolute lg:left-[calc(var(--dp)*98)] lg:top-[calc(var(--dp)*98)]">
            <HeroHeading id="home-hero-title" lines={content.headingLines} className="max-w-[16ch]" />

            <div className="relative mt-6 lg:mt-[calc(var(--dp)*20)]">
              <p
                data-hero-desc
                data-anim-hide
                className="max-w-[27ch] font-hand text-[clamp(1.4rem,5.4vw,1.85rem)] font-medium leading-[1.25] tracking-[0.065em] lg:max-w-[calc(var(--dp)*560)] lg:text-[calc(var(--dp)*28)]"
              >
                {content.description}
              </p>
              <div data-mouse="swash" className="mt-3 w-[clamp(9rem,40vw,11rem)] lg:mt-[calc(var(--dp)*10)] lg:w-[calc(var(--dp)*172)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative SVG, no optimisation needed */}
                <img
                  data-hero-swash
                  data-anim-hide
                  src={content.artwork.brushStroke.src}
                  alt=""
                  aria-hidden
                  width={content.artwork.brushStroke.width}
                  height={content.artwork.brushStroke.height}
                  className="block h-auto w-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Collage */}
        <div
          data-parallax="collage"
          className="relative ml-auto mt-6 w-[112%] max-w-none translate-x-[6%] sm:mt-2 sm:w-[96%] sm:translate-x-0 lg:absolute lg:right-0 lg:top-[calc(var(--dp)*95.6)] lg:mt-0 lg:w-[calc(var(--dp)*993.3)]"
        >
          <div data-mouse="collage">
            <div data-hero-collage>
              <HeroCollage image={content.artwork.collage} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
