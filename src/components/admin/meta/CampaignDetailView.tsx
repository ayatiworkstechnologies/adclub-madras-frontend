'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { formatDateTime } from '@/lib/admin/format';
import { metaCampaign } from '@/lib/api/meta';
import { cn } from '@/lib/utils/cn';
import type { MetaAdRow, MetaAdSetRow } from '@/types/admin';
import { metricColumns, oneLine } from './CampaignsView';
import { Delivery, Figures, Loading } from './DashboardView';
import { objectiveLabel } from './format';
import { ConnectionBanner, MEASURES, MeasureChart, PeriodFilters, PeriodNote, Segments, useLoad, usePeriod, Wide, type Measure } from './shared';

const words = (code: string) => (code ? code.charAt(0) + code.slice(1).toLowerCase().replaceAll('_', ' ') : '');

/** One campaign: its figures, its days, its ad sets and its ads. Read-only. */
export function CampaignDetailView({ id, from, to, canManage }: { id: string; from: string; to: string; canManage: boolean }) {
  const period = usePeriod({ date_from: from, date_to: to });
  const { query, backwards } = period;
  const detail = useLoad((signal) => metaCampaign(id, query, signal), backwards ? 'hold' : JSON.stringify(query));
  const [measure, setMeasure] = useState<Measure>('spend');
  const d = detail.data;
  const missing = detail.error && !d;

  const back = (
    <Link href="/admin/marketing/campaigns" className="mb-3 inline-flex min-h-9 items-center gap-1.5 font-semibold underline-offset-4 hover:underline">
      <ArrowLeft aria-hidden size={18} />
      All campaigns
    </Link>
  );

  const adsetColumns: Column<MetaAdSetRow>[] = [
    {
      id: 'name',
      header: 'Ad set',
      cell: (s) => (
        <div className="min-w-40">
          <p className="font-semibold [overflow-wrap:anywhere]">{s.name}</p>
          <p className="text-base text-ink/70 tabular-nums">ID {s.id}</p>
        </div>
      ),
    },
    { id: 'status', header: 'Status', cell: (s) => <Delivery status={s.status} effective={s.effective_status} /> },
    { id: 'goal', header: 'Optimised for', cell: (s) => oneLine(words(s.optimization_goal) || '—') },
    { id: 'ads', header: 'Ads', align: 'right', cell: (s) => s.ads },
    ...metricColumns<MetaAdSetRow>(d?.currency ?? ''),
  ];
  const adColumns: Column<MetaAdRow>[] = [
    {
      id: 'name',
      header: 'Ad',
      cell: (a) => (
        <div className="min-w-40">
          <p className="font-semibold [overflow-wrap:anywhere]">{a.name}</p>
          <p className="text-base text-ink/70 [overflow-wrap:anywhere]">
            ID {a.id}
            {a.adset_name && `, in ${a.adset_name}`}
          </p>
        </div>
      ),
    },
    { id: 'status', header: 'Status', cell: (a) => <Delivery status={a.status} effective={a.effective_status} /> },
    ...metricColumns<MetaAdRow>(d?.currency ?? ''),
  ];

  if (missing && detail.error?.includes('not in the synced data')) {
    return (
      <>
        {back}
        <PageHeader title="Campaign not found" />
        <AdminEmpty title="This campaign is not in the synced data" description="It may belong to another ad account, or the first sync has not run yet." />
      </>
    );
  }

  return (
    <>
      {back}
      <PageHeader
        title={d?.campaign.name ?? 'Campaign'}
        description={
          d && (
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="tabular-nums">ID {d.campaign.id}</span>
              <span>{objectiveLabel(d.campaign.objective)}</span>
              <Delivery status={d.campaign.status} effective={d.campaign.effective_status} />
              {d.start_time && <span>Started {formatDateTime(d.start_time)}</span>}
              {d.stop_time && <span>Ends {formatDateTime(d.stop_time)}</span>}
            </span>
          )
        }
      />
      {d && <ConnectionBanner status={d.status} canManage={canManage} />}
      <PeriodFilters period={period} timezone={d?.timezone ?? ''} />
      {missing ? (
        <AdminError title="The campaign did not load" description={detail.error!} onRetry={detail.reload} />
      ) : !d ? (
        <Loading />
      ) : (
        <div aria-busy={detail.loading} className={cn('space-y-6 transition-opacity', (detail.loading || backwards) && 'opacity-55')}>
          {detail.error && <AdminError title="The campaign did not refresh" description={`${detail.error} The figures below are from before.`} onRetry={detail.reload} />}
          <PeriodNote from={d.date_from} to={d.date_to} currency={d.currency} timezone={d.timezone} status={d.status} complete={d.complete} coverage={[d.coverage_from, d.coverage_to]} />
          <Figures totals={d.campaign.metrics} reach={d.reach} currency={d.currency} />
          {d.daily.length > 0 && (
            <Panel title="By day" actions={<Segments label="Measure" value={measure} onChange={setMeasure} options={MEASURES} />}>
              <MeasureChart points={d.daily} grain="daily" measure={measure} currency={d.currency} caption={`${d.campaign.name} by day`} />
            </Panel>
          )}
          <Panel title={`Ad sets (${d.adsets.length})`} description="Website leads here count only links that carried the ad set’s ID" padded={false}>
            <Wide label="Ad sets table">
              <DataTable caption="Ad sets" columns={adsetColumns} rows={d.adsets} rowKey={(s) => s.id} empty={<AdminEmpty title="No ad sets synced" />} />
            </Wide>
          </Panel>
          <Panel title={`Ads (${d.ads.length})`} description="Website leads here count only links that carried the ad’s ID" padded={false}>
            <Wide label="Ads table">
              <DataTable caption="Ads" columns={adColumns} rows={d.ads} rowKey={(a) => a.id} empty={<AdminEmpty title="No ads synced" />} />
            </Wide>
          </Panel>
        </div>
      )}
    </>
  );
}
