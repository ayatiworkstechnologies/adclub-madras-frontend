'use client';

import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import { AboutHeading } from '@/components/sections/about/AboutHeading';
import { useHeadingReveal } from '@/components/sections/about/useHeadingReveal';
import { MEMBERSHIP_HIGHLIGHT } from '@/components/sections/membership/UnitedByCreativity';
import { Pagination } from '@/components/ui/Pagination';
import type { PressItem, PressListSection } from '@/types/press';

/**
 * Press coverage: heading, a search box (headline or publisher) with the
 * result count, a year select, then green article cards (4 / 3 / 2 / 1
 * columns) linking out to each publisher, with numbered pagination.
 */
export function PressList({ content }: { content: PressListSection }) {
  const ref = useRef<HTMLElement>(null);
  useHeadingReveal(ref);
  const gridRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [yearIndex, setYearIndex] = useState(0);
  const [page, setPage] = useState(1);
  const titleId = `${content.sectionId}-title`;

  const filtered = useMemo(() => {
    const years = content.yearOptions[yearIndex]?.years;
    const q = query.trim().toLowerCase();
    return content.items.filter(
      (item) => (!years || years.includes(item.year)) && (!q || item.title.toLowerCase().includes(q) || item.publisher.toLowerCase().includes(q)),
    );
  }, [content.items, content.yearOptions, yearIndex, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / content.pageSize));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * content.pageSize, current * content.pageSize);

  const goTo = (next: number) => {
    setPage(next);
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      ref={ref}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="about-frame scroll-mt-24 pb-16 pt-12 lg:pb-[calc(var(--dp)*100)] lg:pt-[calc(var(--dp)*90)]"
    >
      <AboutHeading id={titleId} text={content.heading} lines={content.headingLines} shape={MEMBERSHIP_HIGHLIGHT} stackBelow="none" />
      <p data-heading-extra data-anim-hide className="mt-4 max-w-[46rem] font-display text-[1rem] font-medium leading-snug text-[#333] lg:mt-[calc(var(--dp)*14)] lg:max-w-none lg:text-[max(14px,calc(var(--dp)*17))]">
        {content.description}
      </p>

      <div data-heading-extra data-anim-hide className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center lg:mt-[calc(var(--dp)*40)] lg:gap-[calc(var(--dp)*24)]">
        <label className="flex min-h-11 flex-1 items-center gap-3 border border-ink/40 bg-ivory/70 px-4 transition-[border-color,box-shadow] focus-within:border-ink focus-within:shadow-hard-sm lg:max-w-[calc(var(--dp)*620)]">
          <Search aria-hidden size={16} className="shrink-0 text-ink/50" />
          <span className="sr-only">Search press coverage</span>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={content.searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent py-2.5 font-display text-[0.9rem] text-ink outline-none focus-visible:shadow-none focus-visible:outline-none [&::-webkit-search-cancel-button]:cursor-pointer placeholder:text-ink/45 lg:text-[max(13px,calc(var(--dp)*14))]"
          />
          <span role="status" className="shrink-0 font-display text-[0.85rem] font-bold text-ink/60">
            ({filtered.length})
          </span>
        </label>

        <label className="relative ml-auto inline-flex w-fit items-center">
          <span className="sr-only">Year</span>
          <select
            value={yearIndex}
            onChange={(e) => {
              setYearIndex(Number(e.target.value));
              setPage(1);
            }}
            className="appearance-none border-2 border-ink bg-ink py-2.5 pl-4 pr-10 font-display text-[0.875rem] font-bold leading-none text-ivory shadow-hard-sm outline-offset-2 lg:text-[max(12px,calc(var(--dp)*14))]"
          >
            {content.yearOptions.map((option, i) => (
              <option key={option.label} value={i} className="bg-ivory text-ink">
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden size={16} className="pointer-events-none absolute right-3 text-ivory" />
        </label>
      </div>

      <div ref={gridRef} className="relative mt-10 scroll-mt-28 lg:mt-[calc(var(--dp)*44)]">
        {/* Ink corner bracket at the grid's top-left, as in the design. */}
        <span aria-hidden className="pointer-events-none absolute -left-3 -top-3 size-16 border-l-[1.5px] border-t-[1.5px] border-ink lg:-left-[calc(var(--dp)*16)] lg:-top-[calc(var(--dp)*16)] lg:size-[calc(var(--dp)*84)]" />

        {visible.length ? (
          <ul className="relative grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[calc(var(--dp)*32)] lg:gap-y-[calc(var(--dp)*36)]">
            {visible.map((item) => (
              <PressCard key={item.id} item={item} ctaLabel={content.ctaLabel} />
            ))}
          </ul>
        ) : (
          <p role="status" className="py-10 text-center font-display text-[1.0625rem] font-medium text-[#333]">
            {content.emptyMessage}
          </p>
        )}
      </div>

      <Pagination label="Press pages" current={current} count={pageCount} onChange={goTo} />
    </section>
  );
}

function PressCard({ item, ctaLabel }: { item: PressItem; ctaLabel: string }) {
  return (
    <li className="flex flex-col bg-green-light p-5 transition-transform duration-300 hover:-translate-y-1 lg:p-[calc(var(--dp)*20)]">
      <h3 className="border-b border-ivory/25 pb-3 font-display text-[1.5rem] font-extrabold not-italic normal-case leading-none text-yellow lg:pb-[calc(var(--dp)*12)] lg:text-[max(18px,calc(var(--dp)*26))]">
        {item.publisher}
      </h3>
      {item.date && <p className="mt-3 w-fit bg-ivory px-1.5 py-1 font-display text-[0.625rem] font-bold leading-none text-ink lg:mt-[calc(var(--dp)*12)] lg:text-[max(9px,calc(var(--dp)*10))]">{item.date}</p>}
      <p className="mt-2.5 flex-1 font-display text-[0.875rem] font-medium leading-snug text-ivory lg:mt-[calc(var(--dp)*10)] lg:text-[max(12px,calc(var(--dp)*14))]">{item.title}</p>

      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${ctaLabel}: ${item.title} on ${item.publisher} (opens in a new tab)`}
        className="group mx-auto mt-5 inline-flex w-[72%] items-center justify-center gap-4 border-2 border-ink bg-yellow px-4 py-2.5 font-display text-[0.875rem] font-bold leading-none text-ink shadow-hard transition-[transform,box-shadow] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none lg:mt-[calc(var(--dp)*20)] lg:gap-[calc(var(--dp)*20)] lg:py-[calc(var(--dp)*11)] lg:text-[max(12px,calc(var(--dp)*14))]"
      >
        {ctaLabel}
        <ArrowUpRight aria-hidden size={16} strokeWidth={2.2} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </a>
    </li>
  );
}
