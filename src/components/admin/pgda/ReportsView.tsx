'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { AdminButton, adminButtonClass } from '@/components/admin/ui/Button';
import { SelectField, TextField } from '@/components/admin/ui/Field';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { Skeleton } from '@/components/admin/ui/Skeleton';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { adminErrorMessage } from '@/lib/api/adminError';
import { campaignReport, leadFilterChoices, NONE, reportExportHref, type ReportQuery } from '@/lib/api/pgda';
import { cn } from '@/lib/utils/cn';
import type { CampaignReport, LeadFilterChoices } from '@/types/admin';
import { campaignLabel, formatDay, sourceLabel, todayInIndia } from './leads';
import { CountBars, TrendChart, type Grain } from './ReportCharts';

type Preset = 'all' | '7' | '30' | '90' | 'year' | 'custom';

const PRESETS: { value: Preset; label: string }[] = [
  { value: 'all', label: 'All time' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: 'year', label: 'This year' },
  { value: 'custom', label: 'Chosen dates' },
];

const GRAINS: { value: Grain; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

/** `YYYY-MM-DD` moved by whole days. */
const shift = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

function periodOf(preset: Preset): Pick<ReportQuery, 'date_from' | 'date_to'> {
  const today = todayInIndia();
  if (preset === 'all' || preset === 'custom') return { date_from: '', date_to: '' };
  if (preset === 'year') return { date_from: `${today.slice(0, 4)}-01-01`, date_to: today };
  return { date_from: shift(today, 1 - Number(preset)), date_to: today };
}

/** Days in the report's period, to pick a sensible first view of the trend. */
const spanOf = (r: CampaignReport) => (r.daily.length ? r.daily.length : r.weekly.length * 7);

const choicesOf = (values: string[], all: string, label: (value: string) => string) => [
  { value: '', label: all },
  ...values.map((v) => ({ value: v || NONE, label: label(v) })),
];

/** Campaign results for PGDA: leads, where they came from, how they moved, and how many enrolled. */
export function ReportsView() {
  const [preset, setPreset] = useState<Preset>('all');
  const [query, setQuery] = useState<ReportQuery>({ date_from: '', date_to: '', source: '', campaign: '' });
  const [result, setResult] = useState<{ key: string; data: CampaignReport | null; error: string | null }>({ key: '', data: null, error: null });
  const [version, setVersion] = useState(0);
  const [choices, setChoices] = useState<LeadFilterChoices>({ sources: [], campaigns: [] });
  const [chosenGrain, setGrain] = useState<Grain | null>(null);

  const backwards = query.date_from !== '' && query.date_to !== '' && query.date_from > query.date_to;
  const key = `${version}:${JSON.stringify(query)}`;
  const loading = result.key !== key && !backwards;
  const { data } = result;
  const error = result.key === key ? result.error : null;

  useEffect(() => {
    if (backwards) return;
    const controller = new AbortController();
    campaignReport(query, controller.signal)
      .then((found) => !controller.signal.aborted && setResult({ key, data: found, error: null }))
      .catch((e: unknown) => !controller.signal.aborted && setResult((r) => ({ key, data: r.data, error: adminErrorMessage(e, 'The CMS server did not respond as expected.') })));
    return () => controller.abort();
  }, [key, query, backwards]);

  useEffect(() => {
    const controller = new AbortController();
    leadFilterChoices(controller.signal)
      .then(setChoices)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const set = (changes: Partial<ReportQuery>) => setQuery((q) => ({ ...q, ...changes }));
  const choosePreset = (value: Preset) => {
    setPreset(value);
    if (value !== 'custom') set(periodOf(value));
  };

  // Daily is offered while the period is a year or less; the server sends no days past that.
  const natural: Grain = data ? (data.daily.length && spanOf(data) <= 45 ? 'daily' : spanOf(data) <= 210 ? 'weekly' : 'monthly') : 'weekly';
  const grain: Grain = chosenGrain === 'daily' && data && data.daily.length === 0 ? natural : (chosenGrain ?? natural);
  const points = data ? data[grain] : [];

  const scope = [
    query.source ? sourceLabel(query.source === NONE ? '' : query.source) : '',
    query.campaign ? campaignLabel(query.campaign === NONE ? '' : query.campaign) : '',
  ].filter(Boolean);
  const period = data?.date_from && data.date_to ? `${formatDay(data.date_from)} to ${formatDay(data.date_to)}` : 'All time';

  const exportLink = (format: 'csv' | 'xlsx', label: string) => (
    <a href={reportExportHref(query, format)} download className={adminButtonClass('secondary', 'sm')}>
      <Download aria-hidden size={16} />
      {label}
    </a>
  );

  return (
    <>
      <PageHeader
        title="PGDA Reports"
        description="Counts from the PGDA leads in the database, spam left out. Dates are in India time and include both ends. A lead counts as converted once its status is Enrolled."
        actions={!backwards && (
          <>
            {exportLink('xlsx', 'Export Excel')}
            {exportLink('csv', 'Export CSV')}
          </>
        )}
      />

      <div role="search" aria-label="Report filters" className="mb-6 flex flex-wrap items-end gap-3 border-2 border-ink bg-white p-4 sm:px-5">
        <SelectField label="Period" value={preset} options={PRESETS} onChange={(e) => choosePreset(e.target.value as Preset)} className="grow basis-40 sm:max-w-48" />
        <TextField
          label="From"
          type="date"
          value={query.date_from}
          max={query.date_to || undefined}
          onChange={(e) => {
            setPreset('custom');
            set({ date_from: e.target.value });
          }}
          className="grow basis-36 sm:max-w-44"
        />
        <TextField
          label="To"
          type="date"
          value={query.date_to}
          min={query.date_from || undefined}
          error={backwards ? 'Pick a day on or after the start' : undefined}
          onChange={(e) => {
            setPreset('custom');
            set({ date_to: e.target.value });
          }}
          className="grow basis-36 sm:max-w-44"
        />
        <SelectField label="Source" value={query.source} options={choicesOf(choices.sources, 'Every source', sourceLabel)} onChange={(e) => set({ source: e.target.value })} className="grow basis-40 sm:max-w-56" />
        <SelectField label="Campaign" value={query.campaign} options={choicesOf(choices.campaigns, 'Every campaign', campaignLabel)} onChange={(e) => set({ campaign: e.target.value })} className="grow basis-40 sm:max-w-56" />
        <AdminButton
          variant="quiet"
          disabled={preset === 'all' && !query.source && !query.campaign}
          onClick={() => {
            setPreset('all');
            setQuery({ date_from: '', date_to: '', source: '', campaign: '' });
          }}
        >
          Clear filters
        </AdminButton>
      </div>

      {error && !data ? (
        <AdminError title="The report did not load" description={error} onRetry={() => setVersion((v) => v + 1)} />
      ) : !data ? (
        <div aria-busy className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <div aria-busy={loading} className={cn('space-y-6 transition-opacity', (loading || backwards) && 'opacity-55')}>
          {error && <AdminError title="The report did not refresh" description={`${error} The figures below are from before.`} onRetry={() => setVersion((v) => v + 1)} />}
          <p aria-live="polite" className="text-ink/75">
            {period}
            {scope.length > 0 && `, ${scope.join(', ')}`}
          </p>

          <section aria-label="Summary" className="grid gap-4 sm:grid-cols-[1.4fr_1fr_1fr]">
            <div className="border-2 border-ink bg-yellow p-5">
              <p className="font-semibold">Total leads</p>
              <p className="mt-1 text-[3.5rem] leading-none font-bold">{data.total.toLocaleString('en-IN')}</p>
            </div>
            <div className="border-2 border-ink bg-white p-5">
              <p className="font-semibold">Enrolled</p>
              <p className="mt-1 text-[2.25rem] leading-none font-bold">{data.enrolled.toLocaleString('en-IN')}</p>
            </div>
            <div className="border-2 border-ink bg-white p-5">
              <p className="font-semibold">Enrolment conversion</p>
              <p className="mt-1 text-[2.25rem] leading-none font-bold">{data.conversion === null ? '—' : `${(data.conversion * 100).toLocaleString('en-IN', { maximumFractionDigits: 1 })}%`}</p>
              <p className="mt-2 text-base text-ink/75">Enrolled out of all leads in the period</p>
            </div>
          </section>

          {data.total === 0 ? (
            <Panel title="No leads in this period">
              <AdminEmpty title="Nothing to count yet" description="Choose a longer period or another campaign. Leads appear as soon as someone sends the PGDA enquiry form." />
            </Panel>
          ) : (
            <>
              <Panel
                title="Leads over time"
                description={`${GRAINS.find((g) => g.value === grain)?.label} counts. ${grain === 'weekly' ? 'Weeks start on Monday.' : ''}`}
                actions={
                  <div role="group" aria-label="Show leads per" className="flex border-2 border-ink">
                    {GRAINS.map((g) => {
                      const unavailable = g.value === 'daily' && data.daily.length === 0;
                      return (
                        <button
                          key={g.value}
                          type="button"
                          aria-pressed={grain === g.value}
                          disabled={unavailable}
                          title={unavailable ? 'Daily counts cover a year or less' : undefined}
                          onClick={() => setGrain(g.value)}
                          className={cn(
                            'min-h-9 cursor-pointer px-3 font-semibold not-last:border-r-2 not-last:border-ink disabled:cursor-not-allowed disabled:opacity-45',
                            grain === g.value ? 'bg-ink text-ivory' : 'bg-white hover:bg-ink/8',
                          )}
                        >
                          {g.label}
                        </button>
                      );
                    })}
                  </div>
                }
              >
                <TrendChart points={points} grain={grain} caption={`PGDA leads, ${GRAINS.find((g) => g.value === grain)?.label.toLowerCase()}`} />
              </Panel>

              <div className="grid gap-6 xl:grid-cols-2">
                <Panel title="Leads by status" description="Where every lead in the period stands now">
                  <CountBars caption="Leads by status" rows={data.by_status} />
                </Panel>
                <Panel title="Leads by source" description="The utm_source of the link they followed">
                  <CountBars caption="Leads by source" rows={data.by_source} />
                </Panel>
                <Panel title="Leads by campaign" description="The utm_campaign of the link they followed" className="xl:col-span-2">
                  <CountBars caption="Leads by campaign" rows={data.by_campaign} />
                </Panel>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
