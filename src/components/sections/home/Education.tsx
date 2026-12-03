'use client';

import Image from 'next/image';
import { Fragment, useRef } from 'react';
import { EducationMascotAnimation } from '@/components/animations/EducationMascotAnimation';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { ArrowCta } from '@/components/ui/ArrowCta';
import type { EducationSection } from '@/types/homepage';
import { EDUCATION_CREAM_DOTS, EDUCATION_DOTS, EDUCATION_HIGHLIGHT, PROGRAMME_FRAME } from './education-artwork';
import { StoryHeading } from './StoryHeading';
import { useEducationAnimation } from './useEducationAnimation';

/** Yellow block behind "EDUCATION", anchored to the word's right/top edges (em of the 96px word). */
const EDUCATION_SHAPE: HighlightShape = { ...EDUCATION_HIGHLIGHT, right: -0.248, top: -0.194 };

/** Photo card box (unrotated frame) on the artboard: x 984.64, section y 43.76, 342.76 x 293.04. */
const CARD = { x: 984.64, y: 43.76, w: PROGRAMME_FRAME.width, h: PROGRAMME_FRAME.height };
const inCard = (x: number, y: number, w: number) => ({
  left: `${((x - CARD.x) / CARD.w) * 100}%`,
  top: `${((y - CARD.y) / CARD.h) * 100}%`,
  width: `${(w / CARD.w) * 100}%`,
});

/**
 * "ADVERTISING EDUCATION FOR TOMORROW'S TRAILBLAZERS." — PGDAM.
 *
 * Desktop (>=1024px) reproduces the 1440 artboard (628px tall) with `--dp`.
 * The illustration "board" (green strip, disc + mascot, handwritten line) is
 * artboard x 0..764.8 / y 194.3..608.8; its children are placed in % so the
 * same board is re-proportioned for tablet and mobile. Below 1024px the
 * section stacks: headline, board, then photograph and programme copy.
 */
export function Education({ content }: { content: EducationSection }) {
  const ref = useRef<HTMLElement>(null);
  useEducationAnimation(ref);
  const art = content.decorativeAssets;
  // The original hand lettering is used only while the copy still matches it.
  const lettering = art.statementLettering?.text === content.supportingStatement ? art.statementLettering : undefined;
  const titleId = `${content.sectionId}-title`;

  return (
    <div className="@container relative isolate overflow-x-clip">
      <section
        ref={ref}
        id={content.sectionId}
        data-anim-scope
        aria-labelledby={titleId}
        className="relative pb-16 pt-14 [--dp:calc(min(100cqw,1440px)/1440)] sm:pt-16 lg:h-[calc(var(--dp)*628)] lg:p-0"
      >
        <div className="container-frame relative lg:h-full lg:px-0">
          {/* ---------------- Headline ---------------- */}
          <div className="relative z-10 lg:absolute lg:left-[calc(var(--dp)*101)] lg:top-[calc(var(--dp)*50.6)]">
            <StoryHeading
              id={titleId}
              text={content.headingText}
              lines={content.headingLines}
              shape={EDUCATION_SHAPE}
              outlineClassName="max-md:block max-md:w-fit"
              className="text-[clamp(2.3rem,11vw,3.6rem)] md:text-[min(4rem,calc((100vw-2*var(--gutter))/11.6))] lg:text-[calc(var(--dp)*64)]"
            />
          </div>

          {/* ---------------- Illustration board ---------------- */}
          <div className="relative -mx-(--gutter) mt-6 aspect-[390/410] md:mt-8 md:aspect-[768/430] lg:absolute lg:left-0 lg:top-[calc(var(--dp)*194.31)] lg:mx-0 lg:mt-0 lg:aspect-auto lg:h-[calc(var(--dp)*414.5)] lg:w-[calc(var(--dp)*764.8)]">
            {/* Rough-edged green strip; wider than 1440 it reaches the viewport's left edge. */}
            <div
              aria-hidden
              data-edu-strip
              data-anim-hide
              className="pointer-events-none absolute bottom-0 left-0 right-0 top-[40%] md:right-[26%] md:top-[36%] lg:left-[calc((100cqw-var(--dp)*1440)/-2)] lg:right-0 lg:top-[34.474%]"
            >
              <Image src={art.greenStrip.src} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-fill" />
            </div>

            <EducationMascotAnimation
              mascot={content.mascotImage}
              className="absolute left-[34%] top-0 w-[60%] md:left-[36%] md:w-[34%] lg:left-[51.677%] lg:w-[43.052%]"
            />

            {/* Handwritten statement + brush stroke */}
            <div
              data-edu-statement
              data-anim-hide
              className="absolute left-(--gutter) top-[70%] w-[62%] md:top-[66%] md:w-[28%] lg:left-[13.206%] lg:top-[63.375%] lg:w-[36.611%]"
            >
              {lettering ? (
                <>
                  <Image
                    aria-hidden
                    src={lettering.src}
                    alt=""
                    width={lettering.width}
                    height={lettering.height}
                    className="h-auto w-full"
                  />
                  <p className="sr-only">{content.supportingStatement}</p>
                </>
              ) : (
                <p className="font-hand text-[clamp(1.2rem,5.4vw,1.5rem)] font-medium italic leading-[1.25] tracking-[0.04em] text-cream lg:text-[calc(var(--dp)*24)]">
                  {content.supportingStatement}
                </p>
              )}
            </div>
            <div
              aria-hidden
              data-edu-brush
              data-anim-hide
              className="pointer-events-none absolute left-(--gutter) top-[85%] w-[38%] md:top-[79%] md:w-[17%] lg:left-[13.206%] lg:top-[80.987%] lg:w-[22.49%]"
            >
              <Image src={art.brushStroke.src} alt="" width={art.brushStroke.width} height={art.brushStroke.height} className="h-auto w-full" />
            </div>
          </div>

          {/* ---------------- Photograph + programme copy ---------------- */}
          <div className="mt-14 md:mt-12 md:grid md:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] md:items-center md:gap-12 lg:contents">
            <div
              data-edu-photo
              className="relative mx-auto w-[min(84%,24rem)] md:w-full lg:absolute lg:left-[calc(var(--dp)*984.64)] lg:top-[calc(var(--dp)*43.76)] lg:mx-0 lg:w-[calc(var(--dp)*342.76)]"
            >
              {/* Faint cream dot grid under the frame corner (desktop). */}
              <svg
                aria-hidden
                focusable="false"
                viewBox={`0 0 ${EDUCATION_CREAM_DOTS.width} ${EDUCATION_CREAM_DOTS.height}`}
                className="pointer-events-none absolute hidden lg:block"
                style={inCard(1273.99, 58.62, EDUCATION_CREAM_DOTS.width)}
              >
                {EDUCATION_CREAM_DOTS.dots.map((d) => (
                  <path key={d} d={d} fill={EDUCATION_CREAM_DOTS.fill} fillOpacity={EDUCATION_CREAM_DOTS.opacity} />
                ))}
              </svg>

              {/* Ink dot cluster */}
              <div
                aria-hidden
                data-edu-parallax="dots"
                className="pointer-events-none absolute -left-[7%] -top-[12%] w-[22%] lg:left-[-52.674%] lg:top-[46.151%] lg:w-[28.939%]"
              >
                <svg focusable="false" viewBox={`0 0 ${EDUCATION_DOTS.width} ${EDUCATION_DOTS.height}`} className="block h-auto w-full overflow-visible">
                  {EDUCATION_DOTS.dots.map((d) => (
                    <path key={d} data-edu-dot d={d} fill={EDUCATION_DOTS.fill} />
                  ))}
                </svg>
              </div>

              {/* Vintage frame: layout/parallax > hover > entrance (rotated card) */}
              <div data-edu-parallax="photo" className="group/photo relative aspect-[342.76/293.04] w-full">
                <div data-edu-card data-anim-hide className="size-full" style={{ rotate: `${PROGRAMME_FRAME.angle}deg` }}>
                  <div className="relative size-full transition-transform duration-700 ease-(--ease-out-expo) motion-safe:group-hover/photo:rotate-[1.6deg]">
                    <Image aria-hidden src={art.photoFrame.src} alt="" fill className="pointer-events-none" />
                    <div data-edu-photo-mask className="absolute overflow-hidden bg-ink" style={PROGRAMME_FRAME.window}>
                      <div className="size-full transition-transform duration-700 ease-(--ease-out-expo) motion-safe:group-hover/photo:scale-[1.05]">
                        <Image
                          data-edu-photo-img
                          src={content.programmeImage.src}
                          alt={content.imageAlt}
                          width={content.programmeImage.width}
                          height={content.programmeImage.height}
                          sizes="(min-width: 1024px) 22vw, (min-width: 768px) 40vw, 84vw"
                          className="size-full object-cover"
                        />
                      </div>
                    </div>
                    <svg
                      aria-hidden
                      focusable="false"
                      viewBox={`0 0 ${PROGRAMME_FRAME.width} ${PROGRAMME_FRAME.height}`}
                      className="pointer-events-none absolute inset-0 size-full overflow-visible"
                    >
                      <path d={PROGRAMME_FRAME.front} fill="var(--ink)" />
                      <g data-edu-tape>
                        <path d={PROGRAMME_FRAME.tape} fill="var(--yellow)" fillOpacity={PROGRAMME_FRAME.tapeOpacity} />
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div
              data-edu-copy
              className="mt-14 md:mt-0 lg:absolute lg:right-[calc(var(--dp)*101)] lg:top-[calc(var(--dp)*422)] lg:w-[calc(var(--dp)*600)]"
            >
              <div className="max-w-[36rem] space-y-[1.3em] font-display text-[1.0625rem] font-medium leading-[1.3] tracking-[0.011em] text-[#474746] md:ml-auto md:text-right lg:max-w-none lg:space-y-[calc(var(--dp)*22)] lg:text-[max(13px,calc(var(--dp)*18))] lg:leading-[1.222]">
                {content.paragraphs.map((p) => (
                  <p key={p} data-edu-reveal data-anim-hide>
                    {p.split('\n').map((line, i) => (
                      <Fragment key={i}>
                        {i > 0 && (
                          <>
                            {' '}
                            <br className="hidden lg:inline" />
                          </>
                        )}
                        {line}
                      </Fragment>
                    ))}
                  </p>
                ))}
              </div>
              <div data-edu-reveal data-anim-hide className="mt-9 flex md:justify-end lg:mt-[calc(var(--dp)*24)]">
                <ArrowCta cta={{ label: content.ctaLabel, href: content.ctaUrl }} frame="offset" press />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
