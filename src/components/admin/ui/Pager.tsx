'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { pageWindow } from '@/components/ui/Pagination';
import { cn } from '@/lib/utils/cn';

interface Props {
  /** What is being paged, e.g. "events". */
  noun: string;
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

/** "21–40 of 103 events" with page buttons. The buttons go away when everything fits on one page. */
export function Pager({ noun, page, pageSize, total, onChange }: Props) {
  if (total === 0) return null;
  const count = Math.ceil(total / pageSize);
  const button = 'grid size-10 cursor-pointer place-items-center border-2 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-35';
  const idle = 'border-transparent enabled:hover:border-ink';
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink px-4 py-3 sm:px-5">
      <p aria-live="polite" className="tabular-nums">
        {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total} {noun}
      </p>
      {count > 1 && (
        <nav aria-label={`Pages of ${noun}`}>
          <ul className="flex items-center gap-1">
            <li>
              <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)} className={cn(button, idle)}>
                <ChevronLeft aria-hidden size={18} />
              </button>
            </li>
            {pageWindow(page, count).map((n, i) => (
              <li key={n ?? `gap-${i}`} className="max-sm:hidden">
                {n === null ? (
                  <span aria-hidden className="px-1">
                    …
                  </span>
                ) : (
                  <button type="button" aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)} className={cn(button, n === page ? 'border-ink bg-yellow' : idle)}>
                    {n}
                  </button>
                )}
              </li>
            ))}
            <li className="px-2 tabular-nums sm:hidden">
              Page {page} of {count}
            </li>
            <li>
              <button type="button" aria-label="Next page" disabled={page === count} onClick={() => onChange(page + 1)} className={cn(button, idle)}>
                <ChevronRight aria-hidden size={18} />
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}
