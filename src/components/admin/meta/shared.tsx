'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { RefreshCw, TriangleAlert, Unplug } from 'lucide-react';
import { AdminButton, adminButtonClass } from '@/components/admin/ui/Button';
import { SelectField, TextField } from '@/components/admin/ui/Field';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import type { MetaQuery } from '@/lib/api/meta';
import { cn } from '@/lib/utils/cn';
import type { MetaConnection, MetaPoint } from '@/types/admin';
import { periodName, SeriesChart, type Grain } from '../pgda/ReportCharts';
import { formatDay } from '../pgda/leads';
import { count, DASH, money, PRESETS, periodOf, type Preset } from './format';

/** Loads `load` again whenever `key` changes; keeps the last answer while the next one comes. */
export function useLoad<T>(load: (signal: AbortSignal) => Promise<T>, key: string) {
  const [state, setState] = useState<{ key: string; data: T | null; error: string | null }>({ key: '', data: null, error: null });
  const [version, setVersion] = useState(0);
  const full = `${version}:${key}`;
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then((data) => !controller.signal.aborted && setState({ key: full, data, error: null }))
      .catch((e: unknown) => !controller.signal.aborted && setState((s) => ({ key: full, data: s.data, error: adminErrorMessage(e, 'The CMS server did not respond as expected.') })));
    return () => controller.abort();
    // `load` is rebuilt on each render; `key` says when it asks for something else.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback((data: T) => setState({ key: full, data, error: null }), [full]);
  return { data: state.data, error: state.key === full ? state.error : null, loading: state.key !== full, reload, setData };
}

/** The period and campaign a screen shows, with its preset. */
export function usePeriod(initial: Partial<MetaQuery> = {}) {
  const chosen = Boolean(initial.date_from || initial.date_to);
  const [preset, setPreset] = useState<Preset>(chosen ? 'custom' : '30');
  const [query, setQuery] = useState<MetaQuery>({ date_from: '', date_to: '', campaign: '', ...initial });
  const backwards = query.date_from !== '' && query.date_to !== '' && query.date_from > query.date_to;
  return {
    preset,
    query,
    backwards,
    set: (changes: Partial<MetaQuery>) => setQuery((q) => ({ ...q, ...changes })),
    choose: (value: Preset, timezone: string) => {
      setPreset(value);
      if (value !== 'custom') setQuery((q) => ({ ...q, ...periodOf(value, timezone) }));
    },
    dates: (changes: Partial<MetaQuery>) => {
      setPreset('custom');
      setQuery((q) => ({ ...q, ...changes }));
    },
    reset: () => {
      setPreset('30');
      setQuery({ date_from: '', date_to: '', campaign: '' });
    },
  };
}

type Period = ReturnType<typeof usePeriod>;

/** Period presets, chosen dates and, where given, the campaign. */
export function PeriodFilters({ period, timezone, campaigns }: { period: Period; timezone: string; campaigns?: { id: string; name: string }[] }) {
  const { preset, query, backwards } = period;
  return (
    <div role="search" aria-label="Filters" className="mb-6 flex flex-wrap items-end gap-3 border-2 border-ink bg-white p-4 sm:px-5">
      <SelectField label="Period" value={preset} options={PRESETS} onChange={(e) => period.choose(e.target.value as Preset, timezone)} className="grow basis-40 sm:max-w-48" />
      <TextField label="From" type="date" value={query.date_from} max={query.date_to || undefined} onChange={(e) => period.dates({ date_from: e.target.value })} className="grow basis-36 sm:max-w-44" />
      <TextField
        label="To"
        type="date"
        value={query.date_to}
        min={query.date_from || undefined}
        error={backwards ? 'Pick a day on or after the start' : undefined}
        onChange={(e) => period.dates({ date_to: e.target.value })}
        className="grow basis-36 sm:max-w-44"
      />
      {campaigns && (
        <SelectField
          label="Campaign"
          value={query.campaign}
          options={[{ value: '', label: 'Every campaign' }, ...campaigns.map((c) => ({ value: c.id, label: c.name || c.id }))]}
          onChange={(e) => period.set({ campaign: e.target.value })}
          className="grow basis-48 sm:max-w-72"
        />
      )}
      <AdminButton variant="quiet" disabled={preset === '30' && !query.date_from && !query.campaign} onClick={period.reset}>
        Clear filters
      </AdminButton>
    </div>
  );
}

const when = (iso: string | null) => (iso ? formatDateTime(iso) : 'never');

/**
 * Where the figures stand: not connected, waiting, syncing, failing or out of date. Says so
 * plainly, keeps the last good figures in view, and points admins to the settings.
 */
export function ConnectionBanner({ status, canManage }: { status: MetaConnection; canManage: boolean }) {
  const settings = canManage && (
    <Link href="/admin/marketing/integration" className={adminButtonClass('secondary', 'sm', 'mt-3')}>
      Open Integration Settings
    </Link>
  );
  const box = (tone: 'plain' | 'attention' | 'danger', icon: ReactNode, title: string, body: ReactNode) => (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('mb-6 flex gap-3 border-2 p-4 sm:p-5', tone === 'danger' ? 'border-danger bg-white' : 'border-ink', tone === 'attention' ? 'bg-yellow' : 'bg-white')}
    >
      <span aria-hidden className={cn('mt-0.5 shrink-0', tone === 'danger' && 'text-danger')}>
        {icon}
      </span>
      <div className="min-w-0">
        <p className={cn('text-lg font-bold', tone === 'danger' && 'text-danger')}>{title}</p>
        <div className="mt-1 max-w-[70ch]">{body}</div>
        {settings}
      </div>
    </div>
  );
  const since = status.last_success_at ? ` The figures below are from the last full sync, ${when(status.last_success_at)}.` : '';

  switch (status.state) {
    case 'not_configured':
      return box('plain', <Unplug size={22} />, 'Meta Ads is not connected', 'Figures appear here once the club’s Meta ad account is connected in Integration Settings. Until then nothing is shown: no sample or estimated figures.');
    case 'never_synced':
      return box('plain', <RefreshCw size={22} />, 'Connected, waiting for the first sync', 'The first sync runs within 3 hours. An admin can start one now from Integration Settings.');
    case 'syncing':
      return box('plain', <RefreshCw size={22} className="motion-safe:animate-spin" />, 'Syncing with Meta', `New figures appear when the sync finishes.${since}`);
    case 'needs_reconnecting':
      return box('danger', <TriangleAlert size={22} />, 'Meta no longer accepts the connection', <>{status.last_error}{since}</>);
    case 'error':
      return box('attention', <TriangleAlert size={22} />, 'The last sync did not finish', <>{status.last_error}{since}</>);
    default:
      if (status.stale) return box('attention', <TriangleAlert size={22} />, 'These figures may be out of date', `The last full sync was ${when(status.last_success_at)}. Syncs run every 3 hours.`);
      return null;
  }
}

/** One line under the filters: the period, its currency and time zone, and how fresh it is. */
export function PeriodNote({ from, to, currency, timezone, status, complete, coverage }: {
  from: string;
  to: string;
  currency: string;
  timezone: string;
  status: MetaConnection;
  complete: boolean;
  coverage: [string | null, string | null];
}) {
  return (
    <div aria-live="polite" className="space-y-1 text-ink/75">
      <p>
        {formatDay(from)} to {formatDay(to)}
        {timezone && `, days in ${timezone} time`}
        {currency && `, amounts in ${currency}`}.
        {status.last_success_at && ` Last synced ${formatDateTime(status.last_success_at)}.`}
      </p>
      {!complete && coverage[0] && coverage[1] && (
        <p>
          Meta’s results are stored from {formatDay(coverage[0])} to {formatDay(coverage[1])}. Days outside that show {DASH}, not zero.
        </p>
      )}
    </div>
  );
}

/** A figure on its own: label, value, and what it means. */
/** A table with many figure columns scrolls sideways inside its panel instead of widening the page. */
export function Wide({ label, children }: { label: string; children: ReactNode }) {
  return (
    // tabIndex: the scroll area must be reachable by keyboard.
    <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ink">
      {children}
    </div>
  );
}

export function Kpi({ label, value, note, hero = false }: { label: string; value: string; note?: string; hero?: boolean }) {
  return (
    <div className={cn('min-w-0 border-2 border-ink p-4 sm:p-5', hero ? 'bg-yellow' : 'bg-white')}>
      <p className="font-semibold">{label}</p>
      <p className={cn('mt-1 leading-none font-bold tabular-nums [overflow-wrap:anywhere]', hero ? 'text-[clamp(2.25rem,1.8rem+1.6vw,3.25rem)]' : 'text-[clamp(1.75rem,1.5rem+0.8vw,2.25rem)]')}>{value}</p>
      {note && <p className="mt-2 text-base text-ink/75">{note}</p>}
    </div>
  );
}

/** A row of buttons that picks one option, as in PGDA Reports. */
export function Segments<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string; disabled?: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap border-2 border-ink">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          disabled={Boolean(o.disabled)}
          title={o.disabled}
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-9 cursor-pointer px-3 font-semibold not-last:border-r-2 not-last:border-ink disabled:cursor-not-allowed disabled:opacity-45',
            value === o.value ? 'bg-ink text-ivory' : 'bg-white hover:bg-ink/8',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export type Measure = 'spend' | 'link_clicks' | 'meta_leads' | 'website_leads' | 'impressions' | 'reach';

export const MEASURES: { value: Measure; label: string }[] = [
  { value: 'spend', label: 'Spend' },
  { value: 'link_clicks', label: 'Link clicks' },
  { value: 'meta_leads', label: 'Meta leads' },
  { value: 'website_leads', label: 'Website leads' },
  { value: 'impressions', label: 'Impressions' },
  { value: 'reach', label: 'Reach' },
];

/** One measure over time. Days that were never synced are gaps, never zero. */
export function MeasureChart({ points, grain, measure, currency, caption }: { points: MetaPoint[]; grain: Grain; measure: Measure; currency: string; caption: string }) {
  const name = MEASURES.find((m) => m.value === measure)!.label;
  const show = (v: number | null) => (measure === 'spend' ? money(v, currency) : count(v));
  const valueOf = (p: MetaPoint) => (measure === 'website_leads' ? p.website_leads : p.synced ? p[measure] : null);
  const known = points.map(valueOf).filter((v): v is number => v !== null);
  const total = known.reduce((a, b) => a + b, 0);
  return (
    <SeriesChart
      points={points.map((p) => {
        const v = valueOf(p);
        const lines = measure === 'website_leads' ? [`${p.enrolled} enrolled`] : p.synced ? [] : ['Not synced'];
        return { start: p.start, value: v, title: `${show(v)} ${v === null ? '' : name.toLowerCase()}`.trim(), lines };
      })}
      grain={grain}
      caption={caption}
      summary={measure === 'reach' ? `daily reach, highest ${count(known.length ? Math.max(...known) : null)}` : `${show(known.length ? total : null)} ${name.toLowerCase()}`}
      head={['Period', name, ...(measure === 'website_leads' ? ['Enrolled'] : [])]}
      rows={points.map((p) => [periodName(p.start, grain), show(valueOf(p)), ...(measure === 'website_leads' ? [p.enrolled] : [])])}
      axis={(v) => (measure === 'spend' ? money(v, currency, true) : v.toLocaleString('en-IN', { notation: 'compact' }))}
      left={measure === 'spend' ? 64 : 48}
    />
  );
}
