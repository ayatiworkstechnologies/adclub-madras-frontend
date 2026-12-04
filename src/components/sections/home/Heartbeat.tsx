'use client';

import Image from 'next/image';
import { Fragment, useRef } from 'react';
import { OutlineTabWord } from '@/components/brand/OutlineTabWord';
import { ArrowCta } from '@/components/ui/ArrowCta';
import type { HeartbeatContent } from '@/types/homepage';
import { HighlightDeck } from './HighlightDeck';
import { useHeartbeatAnimation } from './useHeartbeatAnimation';

/**
 * "THE HEARTBEAT OF CREATIVITY SINCE 1956."
 *
 * Desktop (>=1024px) reproduces the 1440 artboard using `--dp` (one design
 * pixel = min(section width, 1440px) / 1440). The organic shapes are pinned to
 * the viewport edges; everything else sits in a centred 1440 frame. Below
 * 1024px the content flows vertically and the decorative artwork is placed so
 * it never covers body copy.
 *
 * Animated decor follows the hero's wrapper convention:
 * [data-hb-parallax] (scroll) > entrance target > [data-hb-float] (idle).
 */
export function Heartbeat({ content }: { content: HeartbeatContent }) {
  const ref = useRef<HTMLElement>(null);
  useHeartbeatAnimation(ref, content.decorativeText.filledRatio);
  const { artwork } = content;
  const fill = `${Math.round(content.decorativeText.filledRatio * 1000) / 10}%`;

  return (
    <section
      ref={ref}
      data-anim-scope
      aria-labelledby="heartbeat-title"
      className="@container relative isolate overflow-x-clip"
    >
      <div className="relative pb-10 pt-10 [--dp:calc(min(100cqw,1440px)/1440)] sm:pb-14 sm:pt-14 lg:p-0">
        {/* ---------- Organic shapes (viewport edges) ---------- */}
        <div
          aria-hidden
          data-hb-parallax="green"
          // Only a sliver shows (to x 67 at 1440) so it never runs under the headline.
          className="pointer-events-none absolute left-0 top-10 -z-10 w-[clamp(4rem,15vw,7rem)] -translate-x-[72%] sm:top-14 sm:-translate-x-[62%] lg:top-[calc(var(--dp)*18.5)] lg:w-[calc(var(--dp)*158.5)] lg:-translate-x-[57.4%]"
        >
          <Image
            data-hb-green
            src={artwork.greenShape.src}
            alt=""
            width={artwork.greenShape.width}
            height={artwork.greenShape.height}
            sizes="(min-width: 1024px) 11vw, 15vw"
            className="h-auto w-full"
          />
        </div>

        <div
          aria-hidden
          data-hb-parallax="yellow"
          className="pointer-events-none absolute bottom-44 right-0 -z-10 w-[clamp(5.5rem,24vw,10rem)] sm:bottom-48 lg:bottom-auto lg:top-[calc(var(--dp)*99)] lg:w-[calc(var(--dp)*224.2)]"
        >
          <Image
            data-hb-yellow
            src={artwork.yellowShape.src}
            alt=""
            width={artwork.yellowShape.width}
            height={artwork.yellowShape.height}
            sizes="(min-width: 1024px) 16vw, 24vw"
            className="h-auto w-full"
          />
        </div>

        {/* ---------- 1440 frame ---------- */}
        <div className="container-frame relative md:grid md:grid-cols-2 md:items-center md:gap-x-10 lg:block lg:min-h-[calc(var(--dp)*625)] lg:px-0">
          {/* Left: headline, intro, CTA */}
          <div className="relative md:col-span-2 lg:absolute lg:left-[calc(var(--dp)*102)] lg:top-[calc(var(--dp)*48)] lg:w-[calc(var(--dp)*602)]">
            <h2
              id="heartbeat-title"
              aria-label={content.headingText}
              className="font-poster text-[clamp(2.4rem,10vw,4rem)] font-normal not-italic leading-[1.3] tracking-[-0.015em] text-ink lg:text-[calc(var(--dp)*64)]"
            >
              {content.headingLines.map((line, i) => (
                <span key={i} aria-hidden className="block [clip-path:inset(-0.9em_-0.4em_-0.12em_-0.3em)]">
                  <span data-hb-line data-anim-hide className="block">
                    {line.segments.map((segment, j) => (
                      <Fragment key={j}>
                        {j > 0 && ' '}
                        {segment.emphasis === 'outline-tab' ? (
                          <OutlineTabWord
                            text={segment.text}
                            scale={1.5}
                            tabRight={-0.01}
                            tabTop={-0.125}
                            className="font-display font-bold"
                          />
                        ) : (
                          segment.text
                        )}
                      </Fragment>
                    ))}
                  </span>
                </span>
              ))}
            </h2>

            {/* Starburst */}
            <div
              aria-hidden
              data-hb-parallax="star"
              className="pointer-events-none absolute right-0 top-[26%] w-[clamp(3rem,12vw,4.75rem)] lg:left-[calc(var(--dp)*420)] lg:right-auto lg:top-[calc(var(--dp)*126)] lg:w-[calc(var(--dp)*87.4)]"
            >
              <div data-hb-star data-anim-hide>
                {/* eslint-disable-next-line @next/next/no-img-element -- 2KB decorative SVG */}
                <img
                  src={artwork.starburst.src}
                  alt=""
                  width={artwork.starburst.width}
                  height={artwork.starburst.height}
                  className="block h-auto w-full"
                />
              </div>
            </div>

            <p
              data-hb-reveal
              data-anim-hide
              className="mt-6 max-w-[36rem] font-display text-[1.125rem] font-semibold leading-[1.3] text-[#474746] lg:mt-[calc(var(--dp)*18.5)] lg:max-w-none lg:text-[max(14px,calc(var(--dp)*20))] lg:leading-[1.275]"
            >
              {content.description}
            </p>

            <div data-hb-reveal data-anim-hide className="mt-8 lg:mt-[calc(var(--dp)*33)]">
              <ArrowCta cta={content.cta} />
            </div>
          </div>

          {/* Right: handwritten editorial column */}
          <p
            data-hb-editorial
            data-anim-hide
            className="mt-12 max-w-[34rem] font-hand text-[clamp(1.3rem,4.8vw,1.6rem)] font-medium leading-[1.25] tracking-[0.065em] lg:absolute lg:left-[calc(var(--dp)*703)] lg:top-[calc(var(--dp)*50)] lg:mt-0 lg:w-[calc(var(--dp)*645)] lg:max-w-none lg:text-[calc(var(--dp)*24)]"
          >
            {content.editorialText}
          </p>

          {/* Highlight cards: stack up one by one with the scroll */}
          <div className="relative mx-auto mt-14 w-[min(23rem,80vw)] sm:mt-16 md:mt-12 md:w-full md:max-w-[23rem] lg:absolute lg:left-[calc(var(--dp)*847)] lg:top-[calc(var(--dp)*219)] lg:mx-0 lg:mt-0 lg:w-[calc(var(--dp)*370)]">
            <div data-hb-parallax="deck">
              <div data-hb-deck>
                <HighlightDeck cards={content.highlightCards} texture={artwork.cardTexture} />
              </div>
            </div>
          </div>

          {/* Decorative "SINCE 1956." with mascot (kept clear of the fixed-size CTA on small desktops) */}
          <div className="mt-14 md:col-span-2 lg:absolute lg:left-[max(calc(var(--dp)*400),340px)] lg:top-[calc(var(--dp)*466)] lg:mt-0">
            <div
              data-hb-parallax="deco"
              className="pl-[0.72em] text-[clamp(3rem,15vw,5.4rem)] lg:pl-0 lg:text-[calc(var(--dp)*86)]"
            >
              <p
                data-hb-deco
                data-anim-hide
                aria-hidden
                className="relative inline-block whitespace-nowrap font-display font-medium leading-none"
              >
                <span
                  data-hb-deco-text
                  className="bg-clip-text text-transparent [-webkit-text-stroke:max(1px,calc(var(--dp)*1.4))_var(--ink)]"
                  style={{
                    ['--fill' as string]: fill,
                    backgroundImage: 'linear-gradient(90deg, var(--ink) var(--fill), transparent var(--fill))',
                  }}
                >
                  {content.decorativeText.text}
                </span>
                <span className="absolute left-[-0.701em] top-[-0.138em] w-[0.928em]">
                  <span data-hb-mascot className="block">
                    <span data-hb-float className="relative block origin-bottom">
                      <Image
                        src={artwork.mascot.src}
                        alt=""
                        width={artwork.mascot.width}
                        height={artwork.mascot.height}
                        sizes="(min-width: 1024px) 80px, 18vw"
                        className="h-auto w-full select-none"
                      />
                    </span>
                  </span>
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
