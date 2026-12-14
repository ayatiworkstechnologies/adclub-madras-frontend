'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

/** Page numbers to show: first, last and the current page's neighbours, with `null` for each gap ("1 … 4 5 6 … 26"). */
export function pageWindow(current: number, count: number): (number | null)[] {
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

/** Numbered pages between two filled ink arrows (Gallery, Press Release). Renders nothing for a single page. */
export function Pagination({ label, current, count, onChange }: { label: string; current: number; count: number; onChange: (page: number) => void }) {
  if (count <= 1) return null;
  const arrow =
    'grid size-11 place-items-center rounded-full bg-ink text-ivory transition-colors hover:bg-green disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-ink lg:size-[max(40px,calc(var(--dp)*46))]';

  return (
    <nav aria-label={label} className="mt-10 flex items-center justify-center gap-5 lg:mt-[calc(var(--dp)*56)] lg:gap-[calc(var(--dp)*24)]">
      <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => onChange(current - 1)} className={arrow}>
        <ArrowLeft aria-hidden size={18} strokeWidth={2} />
      </button>
      <ol className="flex items-center gap-2 lg:gap-[calc(var(--dp)*10)]">
        {pageWindow(current, count).map((n, i) =>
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
                onClick={() => onChange(n)}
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
      <button type="button" aria-label="Next page" disabled={current === count} onClick={() => onChange(current + 1)} className={arrow}>
        <ArrowRight aria-hidden size={18} strokeWidth={2} />
      </button>
    </nav>
  );
}
