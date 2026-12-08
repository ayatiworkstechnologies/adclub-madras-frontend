'use client';

import { useRef, type CSSProperties } from 'react';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import type { OurFacilitiesSection } from '@/types/about';
import type { HeadingLine } from '@/types/homepage';
import { AboutHeading } from './AboutHeading';
import { dp, fs } from './design-units';
import { CREATIVE_HIGHLIGHT } from './legacy-artwork';
import { useHeadingReveal } from './useHeadingReveal';

/** Yellow block behind "ES" (artboard 857–965 × 2515–2652), anchored to the 96px word. */
const FACILITIES_SHAPE: HighlightShape = { ...CREATIVE_HIGHLIGHT, right: -0.215, top: -0.32 };

/** Yellow starburst bleeding off the right edge of the screen (artboard 1301, 52 from the section top). */
const STARBURST =
  'M114.7 29.8L121.9 116L62.7 0L32.5 14.3L109.1 124.1L3.7 41.1L0 87.3L103.2 136.2L22 141.4L45.7 194.5L108.3 157.2L78.4 247.4L149.7 296.5L134.3 174.6L178.3 292.2L241 286.2L151.7 174.9L249.8 263.2L258.3 204.1L150.4 151.2L254.5 165.9L211.4 99.4L143.8 130.2L162.6 62L114.7 29.8Z';

const two = (n: number) => String(n).padStart(2, '0');

/** Fjalla One subheads ("FACILITIES THAT EMPOWER", "Book The HUB"): 29px, tightened as in the design. */
const subheadStyle = { fontSize: fs(29, 24) };
const subheadClass = 'font-poster font-normal not-italic leading-none tracking-[-0.045em]';
/** Small bold caps labels ("BOOKING TERMS", table header). */
const eyebrowClass = 'font-display font-bold not-italic uppercase leading-none tracking-[0.06em]';
const bodyStyle = { fontSize: fs(20, 16) };

/**
 * Our Facilities (artboard 1440 × 1365): The HUB coworking venue — headline,
 * intro, "Why choose" cards beside the amenities panel, tariff table, booking
 * terms and the black booking/contact card.
 */
export function OurFacilities({ content }: { content: OurFacilitiesSection }) {
  const root = useRef<HTMLElement>(null);
  const titleId = `${content.sectionId}-title`;
  const solid = content.heading.replace(new RegExp(content.highlightedWord, 'i'), '').trim().toUpperCase();
  const lines: HeadingLine[] = [{ segments: [{ text: solid }, { text: content.highlightedWord, emphasis: 'outline-highlight' }] }];
  const { whyChoose, amenities, tariff, terms, contact } = content;

  useHeadingReveal(root);

  return (
    <section
      ref={root}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="relative scroll-mt-32 overflow-x-clip pb-10 pt-8 text-ink outline-none sm:pb-14 sm:pt-14 lg:pb-[calc(var(--dp)*41)] lg:pt-[calc(var(--dp)*75)]"
    >
      <svg
        aria-hidden
        viewBox="0 0 258.3 296.5"
        className="pointer-events-none absolute max-md:hidden"
        style={{ right: dp(-119.7), top: dp(52), width: dp(258.3), height: dp(296.5) }}
      >
        <path d={STARBURST} fill="var(--yellow)" />
      </svg>

      <div className="about-frame relative">
        {/* Headline + intro */}
        <div className="flex flex-col items-center text-center">
          <AboutHeading id={titleId} text={content.heading} lines={lines} shape={FACILITIES_SHAPE} stackBelow="md" className="max-md:[&>span]:flex max-md:[&>span]:flex-col max-md:[&>span]:items-center" />
          <p data-heading-extra data-anim-hide className="font-poster font-normal leading-[1.15] text-[#333]" style={{ fontSize: fs(32, 22), marginTop: fs(35, 18) }}>
            {content.title}
          </p>
          <div data-heading-extra data-anim-hide className="flex flex-col font-display font-medium leading-[1.2] tracking-[0.01em] text-[#333]" style={{ ...bodyStyle, marginTop: fs(28, 16), gap: fs(24, 14) }}>
            {content.intro.map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}
          </div>

          <h3 className="font-display font-extrabold not-italic uppercase leading-none tracking-[0.027em]" style={{ fontSize: fs(37, 26), marginTop: fs(21, 21) }}>
            {whyChoose.heading}
          </h3>
          <p className={`${eyebrowClass} tracking-[0.073em]`} style={{ fontSize: fs(16, 12), marginTop: fs(16, 10) }}>{whyChoose.tagline}</p>
        </div>

        <hr className="border-0 border-t border-ink/30" style={{ marginTop: fs(25, 20) }} />

        {/* Why choose cards + amenities panel */}
        <div className="grid gap-8 lg:grid-cols-[calc(var(--dp)*452)_calc(var(--dp)*430)_1fr] lg:gap-0" style={{ marginTop: fs(20, 20) }}>
          <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-subgrid lg:gap-x-0 lg:gap-y-[calc(var(--dp)*31)]">
            {whyChoose.features.map((feature, index) => (
              <li key={feature.title} className="flex items-start" style={{ columnGap: fs(12.8, 10) }}>
                <span aria-hidden className="grid shrink-0 place-items-center bg-yellow font-display font-bold leading-none" style={{ width: fs(29, 26), height: fs(25, 22), fontSize: fs(16, 14) }}>{two(index + 1)}</span>
                <div>
                  <h4 className="font-poster font-normal not-italic normal-case leading-none tracking-normal" style={{ fontSize: fs(28, 24), marginTop: fs(1.5, 0) }}>{feature.title}</h4>
                  <p className="font-display font-medium leading-[1.2]" style={{ ...bodyStyle, marginTop: fs(9, 8), maxWidth: fs(258, 258) }}>{feature.description}</p>
                </div>
              </li>
            ))}
          </ol>

          <aside aria-labelledby={`${content.sectionId}-amenities`} className="self-start border-l-[5px] border-[#168961] bg-ivory p-5 lg:mr-[calc(var(--dp)*-2)] lg:mt-[calc(var(--dp)*15.5)] lg:px-[calc(var(--dp)*18)] lg:pb-[calc(var(--dp)*12)] lg:pt-[calc(var(--dp)*13)]" style={{ minHeight: dp(218) }}>
            <h3 id={`${content.sectionId}-amenities`} className={`${subheadClass} uppercase`} style={subheadStyle}>{amenities.heading}</h3>
            <p className="font-display font-medium leading-[1.12]" style={{ ...bodyStyle, marginTop: fs(9, 9) }}>{amenities.intro}</p>
            <BulletList items={amenities.items} className="mt-[max(10px,calc(var(--dp)*12))] flex flex-col gap-[max(4px,calc(var(--dp)*3))]" />
          </aside>
        </div>

        {/* Tariff */}
        <h3 className={`${subheadClass} uppercase`} style={{ ...subheadStyle, marginTop: fs(51, 40) }}>{tariff.heading}</h3>
        <div className="overflow-x-auto" style={{ marginTop: fs(14.5, 12) }}>
          <table className="w-full border-collapse bg-ivory text-left">
            <thead className="bg-ink text-yellow">
              <tr style={{ height: fs(38, 36) }}>
                {tariff.columns.map((column, index) => (
                  <th key={column} scope="col" className={`${eyebrowClass} whitespace-nowrap font-bold ${index === 0 ? 'w-[37.6%]' : index === 1 ? 'w-[32.1%]' : ''}`} style={{ fontSize: fs(16, 12), paddingInline: fs(16.5, 8) }}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-display font-medium leading-tight">
              {tariff.rows.map((row) => (
                <tr key={row.label} className="border-b border-ink/20" style={{ height: fs(38, 38), fontSize: fs(20, 15) }}>
                  <th scope="row" className="py-2 font-medium lg:py-0" style={{ paddingInline: fs(16.5, 8) }}>{row.label}</th>
                  <td className="whitespace-nowrap py-2 lg:py-0" style={{ paddingInline: fs(16.5, 8) }}>{row.member}</td>
                  <td className="whitespace-nowrap py-2 lg:py-0" style={{ paddingInline: fs(16.5, 8) }}>{row.nonMember}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Booking terms: two columns, filled top to bottom */}
        <h3 className={eyebrowClass} style={{ fontSize: fs(16, 13), marginTop: fs(16, 16) }}>{terms.heading}</h3>
        <BulletList
          items={terms.items}
          className="mt-[max(10px,calc(var(--dp)*10))] grid gap-x-8 gap-y-[max(6px,calc(var(--dp)*5))] md:grid-flow-col md:grid-cols-[calc(var(--dp)*539)_1fr] md:gap-x-0"
          style={{ gridTemplateRows: `repeat(${Math.ceil(terms.items.length / 2)}, auto)` }}
        />

        {/* Booking card */}
        <div className="grid gap-6 border-t-4 border-yellow bg-ink p-5 text-ivory md:grid-cols-[calc(var(--dp)*736.5)_1fr] md:gap-0 lg:px-[calc(var(--dp)*20.5)] lg:pb-[calc(var(--dp)*4)] lg:pt-[calc(var(--dp)*10)]" style={{ marginTop: fs(41, 32), minHeight: dp(136) }}>
          <div className="md:pr-[calc(var(--dp)*40)]">
            <p className={`${eyebrowClass} text-yellow`} style={{ fontSize: fs(16, 12) }}>{contact.eyebrow}</p>
            <h3 className={`${subheadClass} normal-case`} style={{ ...subheadStyle, marginTop: fs(12, 10) }}>{contact.heading}</h3>
            <p className="max-w-[38rem] font-display font-normal leading-[1.06]" style={{ ...bodyStyle, marginTop: fs(10, 10) }}>{contact.description}</p>
          </div>
          <div className="flex flex-col justify-center border-ivory/40 max-md:border-t max-md:pt-5 md:border-l md:pl-[calc(var(--dp)*105)]" style={{ gap: fs(18, 10), ...bodyStyle, marginBottom: fs(8, 0) }}>
            <a href={`tel:+91${contact.phone}`} className="font-display font-normal leading-none text-ivory hover:text-yellow">{contact.phone}</a>
            <a href={`mailto:${contact.email}`} className="link-underline w-fit font-display font-normal leading-none text-yellow">{contact.email}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function BulletList({ items, className, style }: { items: string[]; className?: string; style?: CSSProperties }) {
  return (
    <ul className={className} style={style}>
      {items.map((item) => (
        <li key={item} className="flex items-baseline font-display font-medium leading-[1.2]" style={{ ...bodyStyle, columnGap: fs(10, 10) }}>
          <span aria-hidden className="size-1.5 shrink-0 -translate-y-[0.2em] bg-[#168961]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
