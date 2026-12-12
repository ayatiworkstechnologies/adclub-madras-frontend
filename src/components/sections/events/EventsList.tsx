'use client';

import { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { ClubEvent, EventFilter, EventsListSection } from '@/types/events';
import { formatDate, formatTimeRange } from './event-format';


/** Today as `YYYY-MM-DD` in local time, for the "Upcoming" filter. */
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Page numbers to show: first, last and the current page's neighbours, with `null` for each gap ("1 … 4 5 6 … 26"). */
function pageWindow(current: number, count: number): (number | null)[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const from = Math.max(2, Math.min(current - 1, count - 4));
  const to = Math.min(count - 1, Math.max(current + 1, 5));
  const pages: (number | null)[] = [1];
  if (from > 2) pages.push(null);
  for (let n = from; n <= to; n++) pages.push(n);
  if (to < count - 1) pages.push(null);
  pages.push(count);
  return pages;
}

function applyFilter(events: ClubEvent[], filter: EventFilter) {
  if (filter === 'all') return events;
  if (filter === 'upcoming') {
    const now = today();
    return events.filter((e) => e.date >= now);
  }
  return events.filter((e) => e.pillar === filter);
}

/**
 * Filter tabs, the torn-paper event strips (one full-bleed band per event,
 * green, turning yellow on hover) and numbered pagination.
 */
export function EventsList({ content }: { content: EventsListSection }) {
  const [filter, setFilter] = useState<EventFilter>('all');
  const [page, setPage] = useState(1);
  const listRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => applyFilter(content.events, filter), [content.events, filter]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / content.pageSize));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * content.pageSize, current * content.pageSize);

  const goTo = (next: number) => {
    setPage(next);
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id={content.sectionId} aria-label={content.heading} className="scroll-mt-24 pb-16 lg:pb-[calc(var(--dp)*90)]">
      <div role="group" aria-label="Filter events" className="about-frame flex flex-wrap justify-center gap-3 lg:gap-[calc(var(--dp)*20)]">
        {content.filters.map((f) => {
          const active = f.id === filter;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setFilter(f.id);
                setPage(1);
              }}
              className={cn(
                'min-w-[4.5rem] border-2 border-ink px-3.5 py-2 font-display text-[0.875rem] font-bold leading-none shadow-hard-sm transition-[background-color,color,transform,box-shadow] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none lg:min-w-[calc(var(--dp)*72)] lg:px-[calc(var(--dp)*14)] lg:py-[calc(var(--dp)*9)] lg:text-[max(12px,calc(var(--dp)*14))]',
                active ? 'bg-ink text-ivory' : 'bg-ivory text-ink hover:bg-yellow',
              )}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div ref={listRef} className="mt-10 scroll-mt-28 lg:mt-[calc(var(--dp)*50)]">
        {visible.length ? (
          <ul className="space-y-6 lg:space-y-[calc(var(--dp)*26)]">
            {visible.map((event) => (
              <EventStrip key={event.id} event={event} content={content} />
            ))}
          </ul>
        ) : (
          <p role="status" className="about-frame py-10 text-center font-display text-[1.0625rem] font-medium text-[#333]">
            {content.emptyMessage}
          </p>
        )}
      </div>

      {pageCount > 1 && (
        <nav aria-label="Events pages" className="about-frame mt-10 flex items-center justify-center gap-5 lg:mt-[calc(var(--dp)*50)] lg:gap-[calc(var(--dp)*24)]">
          <button
            type="button"
            aria-label="Previous page"
            disabled={current === 1}
            onClick={() => goTo(current - 1)}
            className="grid size-11 place-items-center rounded-full border-2 border-ink text-ink transition-colors hover:bg-yellow disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent lg:size-[max(40px,calc(var(--dp)*46))]"
          >
            <ArrowLeft aria-hidden size={18} strokeWidth={2} />
          </button>
          <ol className="flex items-center gap-2 lg:gap-[calc(var(--dp)*10)]">
            {pageWindow(current, pageCount).map((n, i) =>
              n === null ? (
                <li key={`gap-${i}`} aria-hidden className="px-0.5 font-display text-[0.8rem] font-bold text-ink">
                  …
                </li>
              ) : (
              <li key={n}>
                <button
                  type="button"
                  aria-label={`Page ${n}`}
                  aria-current={n === current ? 'page' : undefined}
                  onClick={() => goTo(n)}
                  className={cn(
                    'grid size-7 place-items-center border border-ink font-display text-[0.8rem] font-bold leading-none transition-colors lg:size-[max(26px,calc(var(--dp)*28))]',
                    n === current ? 'bg-ink text-ivory' : 'text-ink hover:bg-yellow',
                  )}
                >
                  {n}
                </button>
              </li>
              ),
            )}
          </ol>
          <button
            type="button"
            aria-label="Next page"
            disabled={current === pageCount}
            onClick={() => goTo(current + 1)}
            className="grid size-11 place-items-center rounded-full bg-ink text-ivory transition-colors hover:bg-green disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-ink lg:size-[max(40px,calc(var(--dp)*46))]"
          >
            <ArrowRight aria-hidden size={18} strokeWidth={2} />
          </button>
        </nav>
      )}
    </section>
  );
}

function EventStrip({ event, content }: { event: ClubEvent; content: EventsListSection }) {
  const strip = content.strip;
  // Every band is green and fades to the yellow band on hover / keyboard focus; its type turns ink with it.
  const fade = 'transition-colors duration-300';

  return (
    <li className="group/strip relative isolate">
      <Image
        src={strip.src}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-fill transition-opacity duration-300 group-focus-within/strip:opacity-0 group-hover/strip:opacity-0"
      />
      <Image
        src={content.hoverStrip.src}
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-fill opacity-0 transition-opacity duration-300 group-focus-within/strip:opacity-100 group-hover/strip:opacity-100"
      />
      <div className="about-frame flex flex-col gap-5 py-9 sm:flex-row sm:items-center sm:gap-8 lg:min-h-[calc(var(--dp)*200)] lg:gap-[calc(var(--dp)*56)] lg:py-[calc(var(--dp)*30)]">
        {/* Torn paper tag pinned to the band */}
        <div className="relative w-[9.5rem] shrink-0 -rotate-2 lg:w-[calc(var(--dp)*180)]">
          <Image src={content.tagPaper.src} alt="" width={content.tagPaper.width} height={content.tagPaper.height} className="h-auto w-full" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-ink">
            {/* Long labels ("InsightView Series") step down a size so two lines still sit inside the paper. */}
            <p
              className={cn(
                'px-[10%] font-poster leading-[0.95] text-balance',
                event.kind.length > 12 ? 'text-[1.1rem] lg:text-[calc(var(--dp)*22)]' : 'text-[1.35rem] lg:text-[calc(var(--dp)*27)]',
              )}
            >
              {event.kind}
            </p>
            <p className="mt-1.5 font-display text-[0.75rem] font-bold leading-none lg:mt-[calc(var(--dp)*8)] lg:text-[max(11px,calc(var(--dp)*13))]">
              <time dateTime={event.date}>{formatDate(event.date)}</time>
            </p>
          </div>
         
        </div>

        <div className="min-w-0 flex-1">
          <p className={cn('font-display text-[0.875rem] font-bold leading-none lg:text-[max(12px,calc(var(--dp)*14))]', fade, 'text-yellow group-focus-within/strip:text-ink group-hover/strip:text-ink')}>
            {formatTimeRange(event)}
          </p>
          <h3 className={cn('mt-2.5 font-display text-[1.125rem] font-semibold not-italic normal-case leading-snug lg:mt-[calc(var(--dp)*12)] lg:text-[max(15px,calc(var(--dp)*19))]', fade, 'text-ivory group-focus-within/strip:text-ink group-hover/strip:text-ink')}>
            {event.title}
          </h3>
        </div>

        <Link
          href={event.cta.href}
          aria-label={`${event.cta.label}: ${event.title}`}
          className={cn(
            'group inline-flex shrink-0 items-center gap-3 self-start font-display text-[0.875rem] font-bold leading-none sm:self-center lg:gap-[calc(var(--dp)*28)] lg:text-[max(12px,calc(var(--dp)*14))]',
            fade,
            'text-yellow group-focus-within/strip:text-ink group-hover/strip:text-ink',
          )}
        >
          <span className="link-underline">{event.cta.label}</span>
          <ArrowUpRight aria-hidden size={18} strokeWidth={2} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </li>
  );
}
