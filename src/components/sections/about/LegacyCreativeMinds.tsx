'use client';

import { useRef, type CSSProperties } from 'react';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import type { LegacySection } from '@/types/about';
import { AboutHeading } from './AboutHeading';
import { BENEFIT_STRIP_FILL, CREATIVE_HIGHLIGHT, ORGANIC_FRAME } from './legacy-artwork';
import { OrganicPhoto } from './OrganicPhoto';
import { PhoneButton } from './PhoneButton';
import { useLegacyAnimation } from './useLegacyAnimation';

/** Yellow block behind "CREATIVE", anchored to the word's right/top edges (em of the 96px word). */
const CREATIVE_SHAPE: HighlightShape = { ...CREATIVE_HIGHLIGHT, right: -0.166, top: -0.32 };

const dp = (value: number) => `calc(var(--dp) * ${value})`;

/**
 * "A LEGACY OF CREATIVE MINDS." — first About Us section.
 *
 * Desktop (>=1024px) follows the 1440 artboard (`--dp` = one design px):
 * left-aligned poster headline with the hollow "CREATIVE" on its yellow block,
 * the organic green-framed photograph on the right, full-width intro copy, the
 * green strip of handwritten benefits, then the Secretariat contacts and the
 * two phone buttons. Below 1024px everything stacks: headline ("CREATIVE" on
 * its own line on phones), photograph, copy, strip, contacts.
 */
export function LegacyCreativeMinds({ content }: { content: LegacySection }) {
  const ref = useRef<HTMLElement>(null);
  useLegacyAnimation(ref);
  const titleId = `${content.sectionId}-title`;
  const { contact } = content;

  return (
    <section
      ref={ref}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="about-frame relative scroll-mt-32 pb-10 pt-6 sm:pb-14 sm:pt-8 outline-none focus-visible:shadow-none sm:pt-10 lg:pb-[calc(var(--dp)*53)] lg:pt-0"
    >
      {/* ---------------- Headline + photograph ---------------- */}
      <div className="relative md:flex md:items-start md:justify-between md:gap-8 lg:block lg:h-[calc(var(--dp)*297)]">
        <AboutHeading
          id={titleId}
          text={content.heading}
          lines={content.headingLines}
          shape={CREATIVE_SHAPE}
          className="lg:absolute lg:left-[calc(var(--dp)*11)] lg:top-[calc(var(--dp)*99)]"
        />

        <OrganicPhoto
          photo={content.photo}
          className="mx-auto mt-8 w-[min(100%,24rem)] md:mx-0 md:mt-2 md:w-[44%] md:max-w-[22.25rem] md:shrink-0 lg:absolute lg:left-(--op-x) lg:top-(--op-y) lg:mt-0 lg:w-(--op-w) lg:max-w-none"
          style={
            {
              '--op-x': dp(ORGANIC_FRAME.x - 80),
              '--op-y': dp(ORGANIC_FRAME.y - 105),
              '--op-w': dp(ORGANIC_FRAME.width),
            } as CSSProperties
          }
        />
      </div>

      {/* ---------------- Introductory copy ---------------- */}
      <div className="mt-8 space-y-[1.2em] font-display text-[1.125rem] font-medium leading-[1.3] text-[#333] sm:text-[1.1875rem] lg:mt-0 lg:max-w-[calc(var(--dp)*1245)] lg:text-[max(16px,calc(var(--dp)*20))] lg:leading-[1.2]">
        {content.paragraphs.map((paragraph, i) => (
          <p key={i} data-legacy-copy data-anim-hide>
            {paragraph}
          </p>
        ))}
      </div>

      {/* ---------------- Benefits strip ---------------- */}
      <div
        data-legacy-strip
        data-anim-hide
        className="relative mt-8 px-5 py-5 sm:px-6 lg:mt-[calc(var(--dp)*25)] lg:px-[calc(var(--dp)*12)] lg:py-[calc(var(--dp)*20)]"
        style={{ backgroundColor: BENEFIT_STRIP_FILL }}
      >
        <ul className="space-y-2 font-hand text-[1.3rem] font-medium leading-[1.25] text-ivory lg:space-y-0 lg:text-[max(16px,calc(var(--dp)*20.2))] lg:leading-[1.22]">
          {content.benefits.map((benefit, i) => (
            <li key={i} data-legacy-benefit data-anim-hide className="relative pl-[0.9em]">
              <span aria-hidden className="absolute left-[0.1em] top-[0.6em] size-[0.18em] rounded-full bg-yellow" />
              <span className="text-yellow">{benefit.highlight}</span> {benefit.text}
            </li>
          ))}
        </ul>
      </div>

      {/* ---------------- Secretariat contact ---------------- */}
      <div
        data-legacy-contact
        data-anim-hide
        className="mt-8 flex flex-wrap items-baseline gap-x-11 gap-y-1 font-display text-[1.125rem] font-medium leading-[1.3] text-[#333] sm:text-[1.1875rem] lg:mt-[calc(var(--dp)*36)] lg:text-[max(16px,calc(var(--dp)*20))]"
      >
        <p className="lg:-ml-0.5">{contact.text}</p>
        <p>
          {contact.emailLabel}{' '}
          <a href={`mailto:${contact.email}`} className="underline decoration-1 underline-offset-[0.18em] [overflow-wrap:anywhere] transition-colors duration-200 hover:text-green">
            {contact.email}
          </a>
        </p>
      </div>
      <ul data-legacy-phones data-anim-hide className="mt-7 flex flex-wrap gap-x-6 gap-y-5 lg:mt-[calc(var(--dp)*25)]">
        {contact.phones.map((phone, i) => (
          <li key={i}>
            <PhoneButton phone={phone} />
          </li>
        ))}
      </ul>
    </section>
  );
}
