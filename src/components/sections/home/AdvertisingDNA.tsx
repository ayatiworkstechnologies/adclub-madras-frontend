'use client';

import Image from 'next/image';
import { Fragment, useRef } from 'react';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { isDraftFile } from '@/lib/cms/media';
import type { AdvertisingDnaContent } from '@/types/homepage';
import { DNA_ARROW, DNA_GREEN_STRIP, DNA_HIGHLIGHT, DNA_MOBILE_GREEN_EDGE, PHOTO_FRAME } from './story-artwork';
import { StoryHeading } from './StoryHeading';
import { useAdvertisingDnaAnimation } from './useAdvertisingDnaAnimation';

/** Yellow block behind "DNA.", anchored to the word's right/top edges (em of the 96px word). */
const DNA_SHAPE: HighlightShape = { ...DNA_HIGHLIGHT, right: -0.159, top: -0.173 };

/**
 * Photo composition box ("board"): artboard x 86..510, DNA y 118..500.
 * Children are placed in % of this box so the same composition scales from
 * mobile to desktop.
 */
const BOARD = { x: 86, y: 118, w: 424, h: 382 };
const inBoard = (x: number, y: number, w: number) => ({
  left: `${((x - BOARD.x) / BOARD.w) * 100}%`,
  top: `${((y - BOARD.y) / BOARD.h) * 100}%`,
  width: `${(w / BOARD.w) * 100}%`,
});

/**
 * "ADVERTISING DNA." — first half of the Advertising DNA + MADDYS story.
 *
 * Desktop (>=1024px) reproduces the 1440 artboard with `--dp` (set by
 * <AdvertisingStory />). Below that, content stacks: headline and copy, the
 * framed photographs, the handwritten caption, then the mascot.
 */
export function AdvertisingDNA({ content }: { content: AdvertisingDnaContent }) {
  const ref = useRef<HTMLElement>(null);
  useAdvertisingDnaAnimation(ref);
  const { primaryImage, secondaryImage, mascotImage, decorativeAssets } = content;
  const yellow = decorativeAssets.yellowShape;
  const captionWords = content.handwrittenCaption.split(' ');

  return (
    <section
      ref={ref}
      data-anim-scope
      aria-labelledby="dna-title"
      className="relative pb-6 pt-10 sm:pt-14 lg:h-[calc(var(--dp)*628)] lg:p-0"
    >
      {/* Torn yellow paper pinned to the viewport's left edge (desktop). */}
      <div
        aria-hidden
        data-dna-parallax="yellow"
        className="pointer-events-none absolute left-0 top-[calc(var(--dp)*38)] -z-10 hidden h-[calc(var(--dp)*407.1)] w-[calc(var(--dp)*275_+_(100%_-_var(--dp)*1440)/2)] lg:block"
      >
        {/* Wider than 1440 the paper stretches sideways so it still tucks under the photo frame. */}
        <Image src={yellow.src} alt="" width={yellow.width} height={yellow.height} sizes="25vw" className="size-full object-fill" />
      </div>

      {/* Former desktop green strip under the frame. The shared MADDYS band now draws this whole edge
          (traced from the approved reference), so the strip stays hidden; kept for the mobile/tablet artwork set. */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-0 top-[calc(var(--dp)*360)] -z-20 hidden h-[calc(var(--dp)*300)] w-[calc(var(--dp)*1000_+_(100%_-_var(--dp)*1440)/2)]"
      >
        <div className="flex-1" style={{ background: 'linear-gradient(to bottom, transparent calc(var(--dp) * 20), #137856 calc(var(--dp) * 20))' }} />
        <svg focusable="false" viewBox={DNA_GREEN_STRIP.viewBox} preserveAspectRatio="none" className="block h-full w-[calc(var(--dp)*1000)] shrink-0">
          <path d={DNA_GREEN_STRIP.d} fill="#137856" />
        </svg>
      </div>

      <div className="container-frame relative md:grid md:grid-cols-[1.15fr_1fr] md:gap-x-10 lg:block lg:h-full lg:px-0">
        {/* Headline + copy */}
        <div className="relative md:col-span-2 lg:absolute lg:left-[calc(var(--dp)*772)] lg:top-[calc(var(--dp)*66.5)] lg:w-[calc(var(--dp)*568)]">
          <StoryHeading
            id="dna-title"
            text={content.headingText}
            lines={content.headingLines}
            shape={DNA_SHAPE}
            outlineGap={0.05}
            className="text-[clamp(2.3rem,10.4vw,4rem)] lg:text-[calc(var(--dp)*64)]"
          />
          <div className="mt-8 max-w-[36rem] space-y-[1.3em] font-display text-[1.0625rem] leading-[1.3] tracking-[0.011em] text-[#474746] lg:mt-[calc(var(--dp)*45)] lg:max-w-none lg:space-y-[calc(var(--dp)*22)] lg:text-[max(13px,calc(var(--dp)*18))] lg:leading-[1.222]">
            {content.paragraphs.map((p) => (
              <p key={p} data-dna-reveal data-anim-hide>
                {p}
              </p>
            ))}
          </div>
        </div>

        {/* Curved dotted arrow (desktop): photos -> copy */}
        <svg
          aria-hidden
          focusable="false"
          viewBox={DNA_ARROW.viewBox}
          className="pointer-events-none absolute hidden lg:left-[calc(var(--dp)*640)] lg:top-[calc(var(--dp)*337)] lg:block lg:w-[calc(var(--dp)*135)]"
        >
          <defs>
            <mask id="dna-arrow-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="135" height="151">
              <path data-dna-arrow-reveal d={DNA_ARROW.revealPath} fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
            </mask>
          </defs>
          <g mask="url(#dna-arrow-mask)" fill="var(--ink)">
            <path d={DNA_ARROW.dashes} fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" />
            <path d={DNA_ARROW.head} />
          </g>
        </svg>

        {/* Framed photographs */}
        <div className="relative mt-16 aspect-[424/264] w-[66%] max-w-[34rem] max-md:ml-[10%] sm:mt-20 md:mt-14 md:aspect-[424/382] md:w-full md:row-span-2 lg:absolute lg:left-[calc(var(--dp)*86)] lg:top-[calc(var(--dp)*118)] lg:mt-0 lg:w-[calc(var(--dp)*424)] lg:max-w-none">
          {/* Torn yellow paper behind the photos (mobile/tablet). */}
          <div aria-hidden className="pointer-events-none absolute -left-[calc(var(--gutter)+15%)] -top-[24%] -z-10 w-[60%] md:-left-(--gutter) md:-top-[9%] md:w-[46%] lg:hidden">
            <Image src={yellow.src} alt="" width={yellow.width} height={yellow.height} sizes="40vw" className="h-auto w-full" />
          </div>

          <div data-dna-photo data-anim-hide className="absolute aspect-[419/258] max-md:!left-0 max-md:!top-0 max-md:!w-full" style={inBoard(88, 121, 419)}>
            <svg aria-hidden focusable="false" viewBox={PHOTO_FRAME.viewBox} className="absolute inset-0 size-full">
              {PHOTO_FRAME.back.map((p, i) => (
                <path key={i} d={p.d} fill={p.fill} fillOpacity={p.opacity} />
              ))}
            </svg>
            <div className="absolute left-[6.499%] top-[9.453%] h-[79.64%] w-[87%] overflow-hidden bg-ink">
              <Image
                data-dna-photo-img
                src={primaryImage.src}
                unoptimized={isDraftFile(primaryImage.src)}
                alt={primaryImage.alt}
                width={primaryImage.width}
                height={primaryImage.height}
                sizes="(min-width: 1024px) 26vw, (min-width: 640px) 31rem, 82vw"
                className="size-full object-cover"
              />
            </div>
            <svg aria-hidden focusable="false" viewBox={PHOTO_FRAME.viewBox} className="pointer-events-none absolute inset-0 size-full">
              {PHOTO_FRAME.front.map((p, i) => (
                <path key={i} d={p.d} fill={p.fill} fillOpacity={p.opacity} />
              ))}
            </svg>
          </div>

          <div data-dna-polaroid data-anim-hide className="absolute hidden" style={inBoard(91, 382.5, 172.67)}>
            <Image
              src={secondaryImage.src}
              alt={secondaryImage.alt}
              width={secondaryImage.width}
              height={secondaryImage.height}
              sizes="(min-width: 1024px) 12vw, 40vw"
              className="h-auto w-full"
            />
          </div>
        </div>

        {/* Caption + mascot. Below md they sit on a torn green strip that runs into the MADDYS band. */}
        <div className="relative md:contents">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-(--gutter) -bottom-[8.5rem] top-[-3.25rem] -z-20 md:hidden"
          >
            <svg focusable="false" viewBox="0 0 1000 80" preserveAspectRatio="none" className="block h-14 w-full">
              <path d={DNA_MOBILE_GREEN_EDGE} fill="#137856" />
            </svg>
            <div className="-mt-px h-[calc(100%-3.5rem+1px)] bg-[#137856]" />
          </div>

          {/* Dotted squiggle at the right edge (mobile). */}
          <svg
            aria-hidden
            focusable="false"
            viewBox={DNA_ARROW.viewBox}
            className="pointer-events-none absolute -right-[calc(var(--gutter)+1.5rem)] top-[-5.5rem] w-[6.5rem] md:hidden"
          >
            <path d={DNA_ARROW.dashes} fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" />
          </svg>

        <p
          data-dna-caption
          className="relative mt-14 max-w-[26rem] font-hand max-md:pl-[8%] max-md:pr-[4%] max-md:text-[1.1rem] md:col-start-2 md:row-start-2 md:mt-14 md:self-start text-[1.25rem] font-medium italic leading-[1.28] tracking-[0.068em] text-ink lg:absolute lg:left-[calc(var(--dp)*86)] lg:top-[calc(var(--dp)*450)] lg:mt-0 lg:w-[calc(var(--dp)*545)] lg:max-w-none lg:text-[max(13px,calc(var(--dp)*18))]"
        >
          {captionWords.map((word, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span data-dna-word data-anim-hide className="inline-block">
                {word}
              </span>
            </Fragment>
          ))}
        </p>

        {/* Megaphone mascot */}
        <div
          aria-hidden
          data-dna-parallax="mascot"
          className="pointer-events-none relative ml-auto mt-4 w-[min(52%,16.5rem)] md:w-[min(72%,17rem)] md:col-start-2 md:row-start-3 md:mt-2 md:self-end lg:absolute lg:left-[calc(var(--dp)*1080.3)] lg:top-[calc(var(--dp)*349.1)] lg:mt-0 lg:w-[calc(var(--dp)*263.8)]"
        >
          <div data-dna-mascot data-anim-hide>
            <Image
              src={mascotImage.src}
              alt={mascotImage.alt}
              width={mascotImage.width}
              height={mascotImage.height}
              sizes="(min-width: 1024px) 19vw, 52vw"
              className="h-auto w-full"
            />
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
