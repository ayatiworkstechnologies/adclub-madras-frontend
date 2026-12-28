'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '@/lib/utils/cn';
import type { ReportCount, TrendPoint } from '@/types/admin';

/* One series per chart, so one colour: the brand's bright green, which passes the palette checks
   on white (contrast, lightness, chroma). Text stays in ink. No legend: each title says what is drawn.
   PGDA Reports and the Meta Ads screens share these. A missing value (null) draws nothing and reads
   "—": it is never drawn as zero. */

const share = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : '—');
const many = (n: number, one: string, more = `${one}s`) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : more}`;

/** Clean axis steps: 1, 2 or 5 times a power of ten, about four of them. */
function ticks(max: number): number[] {
  if (max <= 0) return [0, 1];
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? power * 10);
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: top / step + 1 }, (_, i) => i * step);
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** A table with the same numbers, for screen readers, keyboards and anyone who prefers figures. */
export function TableView({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="mt-3 border-t border-ink/15 pt-2">
      <summary className="inline-flex min-h-9 cursor-pointer items-center font-semibold underline-offset-4 hover:underline">Show as a table</summary>
      <div className="mt-2 max-h-80 overflow-auto">
        <table className="w-full border-collapse text-left tabular-nums">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b-2 border-ink">
              {head.map((h, i) => (
                <th key={h} scope="col" className={cn('py-1.5 pr-4 font-bold', i > 0 && 'text-right')}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row[0])} className="border-b border-ink/10">
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="py-1.5 pr-4 font-normal [overflow-wrap:anywhere]">
                      {cell}
                    </th>
                  ) : (
                    <td key={i} className="py-1.5 pr-4 text-right">
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export interface BarDatum {
  key: string;
  label: string;
  value: number | null;
  /** The tooltip's first, bold line */
  title: string;
  lines: string[];
  /** What a screen reader hears for the bar */
  aria: string;
}

const plain = (n: number) => n.toLocaleString('en-IN');

/**
 * Values per category as horizontal bars, in the order given, the value at each bar's end.
 * More shows on hover or focus, and in the table.
 */
export function ValueBars({
  caption,
  rows,
  head,
  cells,
  limit = 10,
  format = plain,
}: {
  caption: string;
  rows: BarDatum[];
  head: string[];
  cells: (string | number)[][];
  limit?: number;
  format?: (value: number) => string;
}) {
  const shown = rows.slice(0, limit);
  const max = Math.max(Number.MIN_VALUE, ...shown.map((r) => r.value ?? 0));
  return (
    <div>
      <ul className="space-y-1">
        {shown.map((r) => (
          <li
            key={r.key}
            tabIndex={0}
            aria-label={r.aria}
            className="group relative grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] items-center gap-3 py-1 outline-offset-2 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]"
          >
            <span className="truncate" title={r.label}>
              {r.label}
            </span>
            <span className="flex min-w-0 items-center gap-2">
              {r.value !== null && r.value > 0 && (
                <span
                  aria-hidden
                  className="h-5 rounded-r-[4px] bg-green-bright transition-[filter] group-hover:brightness-110 group-focus-visible:brightness-110"
                  style={{ width: `max(2px, calc((100% - 3.5rem) * ${r.value / max}))` }}
                />
              )}
              <span aria-hidden className="shrink-0 font-semibold tabular-nums">
                {r.value === null ? '—' : format(r.value)}
              </span>
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute right-0 bottom-full z-10 hidden border-2 border-ink bg-white px-2.5 py-1.5 text-base shadow-hard group-hover:block group-focus-visible:block"
            >
              <strong className="block">{r.title}</strong>
              {r.lines.map((line) => (
                <span key={line} className="block text-ink/75">
                  {line}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      {rows.length > limit && <p className="mt-2 text-base text-ink/75">The {rows.length - limit} smaller ones are in the table.</p>}
      <TableView caption={caption} head={head} rows={cells} />
    </div>
  );
}

/**
 * Leads per category as horizontal bars, longest first, the count at each bar's end.
 * Enrolments and the conversion show on hover or focus, and in the table.
 */
export function CountBars({ caption, rows, limit = 10 }: { caption: string; rows: ReportCount[]; limit?: number }) {
  return (
    <ValueBars
      caption={caption}
      limit={limit}
      rows={rows.map((r) => ({
        key: r.key,
        label: r.label,
        value: r.leads,
        title: many(r.leads, 'lead'),
        lines: [`${r.enrolled} enrolled (${share(r.enrolled, r.leads)})`],
        aria: `${r.label}: ${many(r.leads, 'lead')}, ${r.enrolled} enrolled`,
      }))}
      head={['Name', 'Leads', 'Enrolled', 'Conversion']}
      cells={rows.map((r) => [r.label, r.leads, r.enrolled, share(r.enrolled, r.leads)])}
    />
  );
}

export type Grain = 'daily' | 'weekly' | 'monthly';

const SHORT: Record<Grain, Intl.DateTimeFormat> = {
  daily: new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
  weekly: new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
  monthly: new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
};
const LONG = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const at = (start: string) => new Date(`${start}T00:00:00Z`);

/** How a period is named in the tooltip and the table. */
export function periodName(start: string, grain: Grain) {
  if (grain === 'monthly') return SHORT.monthly.format(at(start));
  return grain === 'weekly' ? `Week of ${LONG.format(at(start))}` : LONG.format(at(start));
}

const HEIGHT = 220;
const PAD = { top: 12, right: 8, bottom: 28, left: 40 };

export interface SeriesPoint {
  start: string;
  /** null: not known for this period. Drawn as a gap, never as zero. */
  value: number | null;
  /** The tooltip's first, bold line */
  title: string;
  lines: string[];
}

/**
 * One measure per day, week or month. Columns while they fit at a readable width; past that a line
 * with a light wash beneath it, broken where a value is missing. Hover, touch or the arrow keys show
 * one period's figures.
 */
export function SeriesChart({
  points,
  grain,
  caption,
  summary,
  head,
  rows,
  axis = plain,
  left = PAD.left,
}: {
  points: SeriesPoint[];
  grain: Grain;
  caption: string;
  /** What the whole chart shows, for screen readers: "12 leads" */
  summary: string;
  head: string[];
  rows: (string | number)[][];
  /** Axis labels */
  axis?: (value: number) => string;
  /** Room for the axis labels */
  left?: number;
}) {
  const [box, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const titleId = useId();
  const pad = { ...PAD, left };
  const plotW = Math.max(0, width - pad.left - pad.right);
  const plotH = HEIGHT - pad.top - pad.bottom;
  const steps = ticks(Math.max(0, ...points.map((p) => p.value ?? 0)));
  const top = steps.at(-1) || 1;
  const n = points.length;
  const slot = n ? plotW / n : 0;
  const columns = slot >= 8;
  const barW = Math.min(24, Math.max(2, slot - 2));
  const x = (i: number) => pad.left + slot * i + slot / 2;
  const y = (v: number) => pad.top + plotH - (v / top) * plotH;
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(plotW / 72))));
  const point = active === null ? null : points[active];

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const leftEdge = e.currentTarget.getBoundingClientRect().left;
    const i = Math.floor((e.clientX - leftEdge - pad.left) / slot);
    setActive(i >= 0 && i < n ? i : null);
  };
  const key = (e: KeyboardEvent<SVGSVGElement>) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -n, End: n };
    if (!(e.key in moves)) return;
    e.preventDefault();
    setActive((i) => Math.min(n - 1, Math.max(0, (i ?? (moves[e.key] > 0 ? -1 : n)) + moves[e.key])));
  };

  // Runs of known values: the line breaks where a value is missing.
  const runs: number[][] = [];
  points.forEach((p, i) => {
    if (p.value === null) return;
    const last = runs.at(-1);
    if (last && last.at(-1) === i - 1) last.push(i);
    else runs.push([i]);
  });
  const lineOf = (run: number[]) => run.map((i, k) => `${k ? 'L' : 'M'}${x(i)},${y(points[i].value!)}`).join('');
  const line = runs.map(lineOf).join('');
  const area = runs.map((run) => `${lineOf(run)}L${x(run.at(-1)!)},${y(0)}L${x(run[0])},${y(0)}Z`).join('');

  return (
    <div>
      <div ref={box} className="relative">
        {width > 0 && n > 0 && (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-labelledby={titleId}
            tabIndex={0}
            onPointerMove={pick}
            onPointerDown={pick}
            onPointerLeave={() => setActive(null)}
            onKeyDown={key}
            onBlur={() => setActive(null)}
            className="block touch-pan-y outline-offset-4"
          >
            <title id={titleId}>{`${caption}: ${summary} over ${many(n, grain === 'daily' ? 'day' : grain === 'weekly' ? 'week' : 'month')}. Use the arrow keys to read each one.`}</title>
            {steps.map((s) => (
              <g key={s}>
                <line x1={pad.left} x2={pad.left + plotW} y1={y(s)} y2={y(s)} stroke="currentColor" strokeOpacity={s === 0 ? 0.45 : 0.12} strokeWidth={1} shapeRendering="crispEdges" />
                <text x={pad.left - 8} y={y(s)} dy="0.32em" textAnchor="end" className="fill-ink/70 text-[0.8125rem] tabular-nums">
                  {axis(s)}
                </text>
              </g>
            ))}
            {columns ? (
              points.map((p, i) => {
                if (!p.value) return null;
                const h = y(0) - y(p.value);
                const r = Math.min(4, h, barW / 2);
                const barLeft = x(i) - barW / 2;
                return (
                  <path
                    key={p.start}
                    d={`M${barLeft},${y(0)}V${y(p.value) + r}Q${barLeft},${y(p.value)} ${barLeft + r},${y(p.value)}H${barLeft + barW - r}Q${barLeft + barW},${y(p.value)} ${barLeft + barW},${y(p.value) + r}V${y(0)}Z`}
                    className={cn('fill-green-bright transition-[filter]', active === i && 'brightness-110')}
                  />
                );
              })
            ) : (
              <>
                <path d={area} className="fill-green-bright" fillOpacity={0.1} />
                <path d={line} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-green-bright" />
                {runs
                  .filter((run) => run.length === 1)
                  .map(([i]) => (
                    <circle key={i} cx={x(i)} cy={y(points[i].value!)} r={2.5} className="fill-green-bright" />
                  ))}
              </>
            )}
            {point && !columns && (
              <>
                <line x1={x(active!)} x2={x(active!)} y1={pad.top} y2={y(0)} stroke="currentColor" strokeOpacity={0.35} strokeWidth={1} />
                {point.value !== null && <circle cx={x(active!)} cy={y(point.value)} r={4.5} strokeWidth={2} className="fill-green-bright stroke-white" />}
              </>
            )}
            {point && columns && <rect x={x(active!) - slot / 2} y={pad.top} width={slot} height={plotH} fill="currentColor" fillOpacity={0.05} />}
            {points.map((p, i) =>
              i % every === 0 ? (
                <text key={p.start} x={x(i)} y={HEIGHT - 8} textAnchor={i === 0 && !columns ? 'start' : 'middle'} className="fill-ink/70 text-[0.8125rem]">
                  {SHORT[grain].format(at(p.start))}
                </text>
              ) : null,
            )}
          </svg>
        )}
        {point && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute top-0 z-10 min-w-36 border-2 border-ink bg-white px-2.5 py-1.5 text-base shadow-hard"
            style={x(active!) > width / 2 ? { right: width - x(active!) + 12 } : { left: x(active!) + 12 }}
          >
            <strong className="block text-body">{point.title}</strong>
            {point.lines.map((l) => (
              <span key={l} className="block text-ink/75">
                {l}
              </span>
            ))}
            <span className="block text-ink/75">{periodName(point.start, grain)}</span>
          </div>
        )}
      </div>
      <TableView caption={caption} head={head} rows={rows} />
    </div>
  );
}

/** Leads per day, week or month, with their enrolments. */
export function TrendChart({ points, grain, caption }: { points: TrendPoint[]; grain: Grain; caption: string }) {
  const total = points.reduce((sum, p) => sum + p.leads, 0);
  return (
    <SeriesChart
      points={points.map((p) => ({ start: p.start, value: p.leads, title: many(p.leads, 'lead'), lines: [`${p.enrolled} enrolled`] }))}
      grain={grain}
      caption={caption}
      summary={many(total, 'lead')}
      head={['Period', 'Leads', 'Enrolled']}
      rows={points.map((p) => [periodName(p.start, grain), p.leads, p.enrolled])}
    />
  );
}
