import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Skeleton } from './Skeleton';

export interface Column<Row> {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  align?: 'left' | 'right';
  /** Needs `onSort` on the table. */
  sortable?: boolean;
  /** Width on wide screens, e.g. `@xl:w-48`, so tables on one screen line up. */
  width?: string;
}

export interface Sort {
  id: string;
  direction: 'asc' | 'desc';
}

interface Props<Row> {
  /** Read by screen readers as the table's name. */
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string | number;
  /** Shown instead of rows when there are none. */
  empty: ReactNode;
  loading?: boolean;
  sort?: Sort;
  onSort?: (sort: Sort) => void;
}

/**
 * Data table. When its container is narrow, each row becomes a labelled block,
 * so nothing scrolls sideways. The explicit roles keep table semantics there.
 * Has no state, so it works in server and client components.
 */
export function DataTable<Row>({ caption, columns, rows, rowKey, empty, loading = false, sort, onSort }: Props<Row>) {
  if (!loading && rows.length === 0) return <>{empty}</>;

  const right = (c: Column<Row>) => c.align === 'right' && '@xl:text-right';

  return (
    <div className="@container">
      <table role="table" aria-busy={loading} className="block w-full border-collapse text-left @xl:table">
        <caption className="sr-only">{caption}</caption>
        {/* Narrow: only sortable headers stay visible, as a row of sort buttons. */}
        <thead role="rowgroup" className="block @xl:table-header-group">
          <tr role="row" className="flex flex-wrap @xl:table-row @xl:border-b-2 @xl:border-ink">
            {columns.map((c) => {
              const sorted = sort?.id === c.id ? sort.direction : undefined;
              const Arrow = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown;
              const canSort = c.sortable && onSort;
              return (
                <th
                  key={c.id}
                  role="columnheader"
                  scope="col"
                  aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cn('font-bold @xl:px-5 @xl:py-2.5', canSort ? 'px-4 pt-2 sm:px-5' : '@max-xl:sr-only', right(c), c.width)}
                >
                  {canSort ? (
                    <button type="button" onClick={() => onSort({ id: c.id, direction: sorted === 'asc' ? 'desc' : 'asc' })} className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 hover:underline">
                      <span>
                        <span className="font-normal @xl:hidden">Sort by </span>
                        {c.header}
                      </span>
                      <Arrow aria-hidden size={15} className={cn(!sorted && 'opacity-50')} />
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block @xl:table-row-group">
          {loading
            ? Array.from({ length: 4 }, (_, i) => (
                <tr key={i} role="row" className="block border-b border-ink/15 py-2 last:border-0 @xl:table-row">
                  {columns.map((c) => (
                    <td key={c.id} role="cell" className="block px-4 py-2 sm:px-5 @xl:table-cell @xl:py-4">
                      <Skeleton className="h-4 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row) => (
                <tr key={rowKey(row)} role="row" className="block border-b border-ink/15 py-2 transition-colors last:border-0 hover:bg-ivory @xl:table-row">
                  {columns.map((c) => (
                    <td key={c.id} role="cell" className={cn('flex items-baseline justify-between gap-4 px-4 py-1 sm:px-5 @xl:table-cell @xl:py-3', right(c))}>
                      <span aria-hidden className="shrink-0 text-base text-ink/70 @xl:hidden">
                        {c.header}
                      </span>
                      <span className="min-w-0 [overflow-wrap:anywhere] @max-xl:text-right">{c.cell(row)}</span>
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
