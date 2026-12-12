'use client';

import { useRef } from 'react';
import Image from 'next/image';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { AboutHeading } from '@/components/sections/about/AboutHeading';
import { CREATIVE_HIGHLIGHT } from '@/components/sections/about/legacy-artwork';
import { useHeadingReveal } from '@/components/sections/about/useHeadingReveal';
import type { MembershipIntroSection } from '@/types/membership';
import { useIntroAnimation } from './useMembershipAnimation';

/** Yellow block behind the last letters of "CREATIVITY." (em of the 96px word). */
export const MEMBERSHIP_HIGHLIGHT: HighlightShape = { ...CREATIVE_HIGHLIGHT, right: -0.12, top: -0.3 };

/**
 * "UNITED BY CREATIVITY." Centred poster headline and two paragraphs, with a
 * laurel branch on each side from 768px (hidden on phones to keep the copy wide).
 */
export function UnitedByCreativity({ content }: { content: MembershipIntroSection }) {
  const ref = useRef<HTMLElement>(null);
  useHeadingReveal(ref);
  useIntroAnimation(ref);
  const titleId = `${content.sectionId}-title`;

  return (
    <section
      ref={ref}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="about-frame relative pb-14 pt-14 sm:pt-16 lg:pb-[calc(var(--dp)*90)] lg:pt-[calc(var(--dp)*110)]"
    >
      {/* Laurels */}
      <div data-laurel-wrap aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-1/2 md:block">
        <div className="about-frame relative flex items-center justify-between lg:px-[calc(var(--dp)*150)]">
          <Image
            data-laurel="left"
            data-anim-hide
            src={content.laurelLeft.src}
            alt=""
            width={content.laurelLeft.width}
            height={content.laurelLeft.height}
            className="h-auto w-[72px] lg:w-[calc(var(--dp)*118)]"
          />
          <Image
            data-laurel="right"
            data-anim-hide
            src={content.laurelRight.src}
            alt=""
            width={content.laurelRight.width}
            height={content.laurelRight.height}
            className="h-auto w-[72px] lg:w-[calc(var(--dp)*118)]"
          />
        </div>
      </div>

      <div className="relative mx-auto max-w-[44rem] text-center md:px-20 lg:max-w-[calc(var(--dp)*900)] lg:px-0">
        <AboutHeading
          id={titleId}
          text={content.heading}
          lines={content.headingLines}
          shape={MEMBERSHIP_HIGHLIGHT}
          className="text-center"
          outlineClassName="max-lg:mx-auto max-sm:!text-[1.2em]"
        />
        <div className="mt-5 space-y-[1.1em] font-display text-[1.0625rem] font-medium leading-[1.35] text-[#333] lg:mt-[calc(var(--dp)*14)] lg:text-[max(15px,calc(var(--dp)*18))]">
          {content.paragraphs.map((paragraph, i) => (
            <p key={i} data-intro-copy data-anim-hide>
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
