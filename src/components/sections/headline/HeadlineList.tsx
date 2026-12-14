'use client';

import { useMemo, useRef, useState } from 'react';
import { Download, Eye, FileText, Search } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { AboutHeading } from '@/components/sections/about/AboutHeading';
import { useHeadingReveal } from '@/components/sections/about/useHeadingReveal';
import { MEMBERSHIP_HIGHLIGHT } from '@/components/sections/membership/UnitedByCreativity';
import type { HeadlineSection, NewsletterIssue } from '@/types/headline';

/**
 * Headline newsletter archive: year tabs and a search box, then one green
 * strip per issue with Preview (opens the PDF) and Download.
 */
export function HeadlineList({ content }: { content: HeadlineSection }) {
  const ref = useRef<HTMLElement>(null);
  useHeadingReveal(ref);
  const [year, setYear] = useState(content.defaultYear);
  const [query, setQuery] = useState('');
  const titleId = `${content.sectionId}-title`;

  const issues = useMemo(() => {
    const q = query.trim().toLowerCase();
    return content.issues.filter((issue) => issue.year === year && (!q || issue.title.toLowerCase().includes(q)));
  }, [content.issues, year, query]);

  return (
    <section
      ref={ref}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="about-frame pb-16 pt-12 lg:pb-[calc(var(--dp)*110)] lg:pt-[calc(var(--dp)*90)]"
    >
      <AboutHeading id={titleId} text={content.heading} lines={content.headingLines} shape={MEMBERSHIP_HIGHLIGHT} stackBelow="none" />

      <div data-heading-extra data-anim-hide className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center lg:mt-[calc(var(--dp)*40)] lg:gap-[calc(var(--dp)*24)]">
        <div role="group" aria-label="Year" className="flex gap-3">
          {content.years.map((y) => {
            const active = y === year;
            return (
              <button
                key={y}
                type="button"
                aria-pressed={active}
                onClick={() => setYear(y)}
                className={cn(
                  'min-w-[4.5rem] border-2 border-ink px-4 py-2.5 font-display text-[0.9rem] font-bold leading-none shadow-hard-sm transition-[background-color,color,transform,box-shadow] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none lg:text-[max(13px,calc(var(--dp)*15))]',
                  active ? 'bg-ink text-ivory' : 'bg-ivory text-ink hover:bg-yellow',
                )}
              >
                {y}
              </button>
            );
          })}
        </div>

        <label className="flex min-h-11 flex-1 items-center gap-3 border border-ink/40 bg-ivory/70 px-4 transition-[border-color,box-shadow] focus-within:border-ink focus-within:shadow-hard-sm sm:ml-auto sm:max-w-[26rem] lg:max-w-[calc(var(--dp)*460)]">
          <Search aria-hidden size={16} className="shrink-0 text-ink/50" />
          <span className="sr-only">Search newsletters</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={content.searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent py-2.5 font-display text-[0.9rem] text-ink outline-none placeholder:text-ink/45 focus-visible:shadow-none focus-visible:outline-none lg:text-[max(13px,calc(var(--dp)*14))]"
          />
          <span role="status" className="shrink-0 font-display text-[0.85rem] font-bold text-ink/60">
            ({issues.length})
          </span>
        </label>
      </div>

      <div className="relative mt-10 lg:mt-[calc(var(--dp)*44)]">
        {/* Ink corner bracket, as on the Gallery and Press grids. */}
        <span aria-hidden className="pointer-events-none absolute -left-3 -top-3 size-16 border-l-[1.5px] border-t-[1.5px] border-ink lg:-left-[calc(var(--dp)*16)] lg:-top-[calc(var(--dp)*16)] lg:size-[calc(var(--dp)*84)]" />
        {issues.length ? (
          <ul className="relative space-y-5 lg:space-y-[calc(var(--dp)*24)]">
            {issues.map((issue) => (
              <IssueStrip key={issue.id} issue={issue} content={content} />
            ))}
          </ul>
        ) : (
          <p role="status" className="relative border-2 border-dashed border-ink/30 py-12 text-center font-display text-[1.0625rem] font-medium text-[#333]">
            {content.emptyMessage}
          </p>
        )}
      </div>
    </section>
  );
}

function IssueStrip({ issue, content }: { issue: NewsletterIssue; content: HeadlineSection }) {
  return (
    <li className="group/issue flex flex-col gap-5 bg-green-light px-6 py-6 text-ivory transition-transform duration-300 hover:-translate-y-1 sm:flex-row sm:items-center sm:justify-between lg:px-[calc(var(--dp)*40)] lg:py-[calc(var(--dp)*32)]">
      <div className="flex items-center gap-5">
        <span className="grid size-14 shrink-0 -rotate-3 place-items-center border-2 border-ink bg-yellow text-ink shadow-hard-sm transition-transform group-hover/issue:rotate-0 lg:size-[calc(var(--dp)*68)]">
          <FileText aria-hidden size={26} />
        </span>
        <div>
          <p className="w-fit bg-ivory px-1.5 py-1 font-display text-[0.7rem] font-bold uppercase leading-none text-ink lg:text-[max(10px,calc(var(--dp)*11))]">{issue.date}</p>
          <h3 className="mt-2 font-poster text-[1.6rem] font-normal not-italic uppercase leading-none text-yellow lg:text-[calc(var(--dp)*34)]">{issue.title}</h3>
        </div>
      </div>

      {issue.pdf ? (
        <div className="flex flex-wrap gap-4">
          <a
            href={issue.pdf}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${content.previewLabel}: ${issue.title} (PDF, opens in a new tab)`}
            className="inline-flex items-center gap-2.5 border-2 border-yellow px-5 py-2.5 font-display text-[0.9rem] font-bold leading-none text-yellow transition-colors hover:bg-yellow hover:text-ink"
          >
            <Eye aria-hidden size={16} />
            {content.previewLabel}
          </a>
          <a
            href={issue.pdf}
            download
            aria-label={`${content.downloadLabel}: ${issue.title} (PDF)`}
            className="inline-flex items-center gap-2.5 border-2 border-ink bg-yellow px-5 py-2.5 font-display text-[0.9rem] font-bold leading-none text-ink shadow-[-4px_4px_0_0_var(--ink)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[-6px_6px_0_0_var(--ink)] active:translate-y-0.5 active:shadow-none"
          >
            <Download aria-hidden size={16} />
            {content.downloadLabel}
          </a>
        </div>
      ) : (
        <p className="font-display text-[0.875rem] font-semibold text-ivory/70">{content.unavailableLabel}</p>
      )}
    </li>
  );
}
