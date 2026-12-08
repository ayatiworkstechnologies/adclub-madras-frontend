'use client';

import { useRef } from 'react';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import type { PastPresidentsSection } from '@/types/about';
import type { HeadingLine } from '@/types/homepage';
import { AboutHeading } from './AboutHeading';
import { CREATIVE_HIGHLIGHT } from './legacy-artwork';
import { PresidentFilmstrip } from './PresidentFilmstrip';
import { useHeadingReveal } from './useHeadingReveal';

/**
 * Yellow block behind the tail of "PRESIDENTS". Same tilted card as
 * "CREATIVE" (artboard 893–1001 × 554–691), anchored to the word's right/top
 * edges in em of the 96px word.
 */
const PRESIDENTS_SHAPE: HighlightShape = { ...CREATIVE_HIGHLIGHT, right: -0.21, top: -0.32 };

/**
 * Past Presidents (artboard 1440 × 697): centred "PAST PRESIDENTS" headline,
 * black count tag flush with the right frame edge, then the film-strip
 * carousel and its controls.
 */
export function PastPresidents({ content }: { content: PastPresidentsSection }) {
  const root = useRef<HTMLElement>(null);
  const titleId = `${content.sectionId}-title`;
  const solid = content.heading.replace(new RegExp(content.highlightedWord, 'i'), '').trim().toUpperCase();
  const lines: HeadingLine[] = [{ segments: [{ text: solid }, { text: content.highlightedWord, emphasis: 'outline-highlight' }] }];

  useHeadingReveal(root);

  return (
    <section
      ref={root}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="scroll-mt-32 overflow-x-clip pb-8 pt-8 outline-none sm:pb-14 sm:pt-12 lg:pb-[calc(var(--dp)*37)] lg:pt-0"
    >
      <div className="about-frame relative mb-6 flex flex-col items-center gap-3 sm:mb-10 sm:gap-4 lg:mb-0 lg:block lg:h-[calc(var(--dp)*181)]">
        <AboutHeading
          id={titleId}
          text={content.heading}
          lines={lines}
          shape={PRESIDENTS_SHAPE}
          stackBelow="md"
          className="text-center max-md:[&>span]:flex max-md:[&>span]:flex-col max-md:[&>span]:items-center lg:absolute lg:left-[calc(50%-var(--dp)*4)] lg:top-[calc(var(--dp)*52)] lg:-translate-x-1/2"
        />
        <p
          data-heading-extra
          data-anim-hide
          className="inline-flex items-center bg-ink px-2.5 py-2 font-display text-[1rem] font-bold italic leading-none text-yellow lg:absolute lg:right-[clamp(20px,5.556vw,80px)] lg:top-[calc(var(--dp)*87)] lg:h-[calc(var(--dp)*42)] lg:px-[calc(var(--dp)*10.4)] lg:py-0 lg:text-[calc(var(--dp)*18)]"
        >
          {content.countLabel}
        </p>
      </div>
      <PresidentFilmstrip presidents={content.presidents} />
    </section>
  );
}
