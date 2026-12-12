'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { AboutHeading } from '@/components/sections/about/AboutHeading';
import { useHeadingReveal } from '@/components/sections/about/useHeadingReveal';
import { MEMBERSHIP_HIGHLIGHT } from '@/components/sections/membership/UnitedByCreativity';
import type { EventsIntroSection } from '@/types/events';

/**
 * "YOUR BILLBOARD TO WHAT'S NEXT." Headline and intro copy on the left, the
 * mascot-and-billboard illustration on the right (stacked under the copy below 768px).
 */
export function BillboardIntro({ content }: { content: EventsIntroSection }) {
  const ref = useRef<HTMLElement>(null);
  useHeadingReveal(ref);
  const titleId = `${content.sectionId}-title`;
  const art = content.illustration;

  return (
    <section
      ref={ref}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="about-frame grid items-center gap-8 pb-12 pt-12 md:grid-cols-[1fr_auto] md:gap-10 lg:gap-[calc(var(--dp)*60)] lg:pb-[calc(var(--dp)*70)] lg:pt-[calc(var(--dp)*90)]"
    >
      <div className="max-w-[46rem] lg:max-w-[calc(var(--dp)*820)]">
        <AboutHeading id={titleId} text={content.heading} lines={content.headingLines} shape={MEMBERSHIP_HIGHLIGHT} stackBelow="md" />
        <div className="mt-4 space-y-[1em] font-display text-[1.0625rem] font-medium leading-[1.35] text-[#333] lg:mt-[calc(var(--dp)*10)] lg:text-[max(15px,calc(var(--dp)*18))]">
          {content.paragraphs.map((paragraph, i) => (
            <p key={i} data-heading-extra data-anim-hide>
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <Image
        data-heading-extra
        data-anim-hide
        src={art.src}
        alt={art.alt}
        width={art.width}
        height={art.height}
        sizes="(min-width: 1024px) 28vw, (min-width: 768px) 40vw, 90vw"
        className="mx-auto h-auto w-[min(100%,22rem)] md:w-[clamp(16rem,30vw,26rem)] lg:w-[calc(var(--dp)*400)]"
      />
    </section>
  );
}
