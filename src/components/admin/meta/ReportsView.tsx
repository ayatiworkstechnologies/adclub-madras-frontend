'use client';

import { useState } from 'react';
import { Download, FileChartColumn } from 'lucide-react';
import { adminButtonClass } from '@/components/admin/ui/Button';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { metaExportHref, metaReport } from '@/lib/api/meta';
import { cn } from '@/lib/utils/cn';
import type { MetaCampaignRow } from '@/types/admin';
import type { Grain } from '../pgda/ReportCharts';
import { metricColumns, oneLine } from './CampaignsView';
import { Figures, hasData, Loading, PlatformBars } from './DashboardView';
import { count, money, objectiveLabel, pct } from './format';
import { ConnectionBanner, MEASURES, MeasureChart, PeriodFilters, PeriodNote, Segments, useLoad, usePeriod, Wide, type Measure } from './shared';

const GRAINS: { value: Grain; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

/** Campaign Reports: the period by day, week or month, by campaign and platform, and website leads against Meta's. */
export function MetaReportsView({ canManage }: { canManage: boolean }) {
  const period = usePeriod();
  const { query, backwards } = period;
  const report = useLoad((signal) => metaReport(query, signal), backwards ? 'hold' : JSON.stringify(query));
  const [chosenGrain, setGrain] = useState<Grain | null>(null);
  const [measure, setMeasure] = useState<Measure>('spend');
  const r = report.data;

  const natural: Grain = r ? (r.daily.length && r.daily.length <= 45 ? 'daily' : r.daily.length && r.daily.length <= 210 ? 'weekly' : 'monthly') : 'daily';
  const grain: Grain = chosenGrain === 'daily' && r && !r.daily.length ? natural : (chosenGrain ?? natural);
  const shown: Measure = measure === 'reach' && grain !== 'daily' ? 'spend' : measure;

  const versus: Column<MetaCampaignRow>[] = [
    { id: 'name', header: 'Campaign', cell: (c) => <span className="block min-w-40 font-semibold [overflow-wrap:anywhere]">{c.name}</span> },
    { id: 'meta_leads', header: 'Meta-reported leads', align: 'right', cell: (c) => oneLine(count(c.metrics.meta_leads)) },
    { id: 'meta_cpl', header: 'Meta CPL', align: 'right', cell: (c) => oneLine(money(c.metrics.meta_cpl, r?.currency ?? '')) },
    { id: 'website_leads', header: 'Website leads', align: 'right', cell: (c) => oneLine(count(c.metrics.website_leads)) },
    { id: 'website_cpl', header: 'Website-lead CPL', align: 'right', cell: (c) => oneLine(money(c.metrics.website_cpl, r?.currency ?? '')) },
    { id: 'enrolled', header: 'Enrolled', align: 'right', cell: (c) => oneLine(count(c.metrics.enrolled)) },
    { id: 'conversion', header: 'Enrolment conversion', align: 'right', cell: (c) => oneLine(pct(c.metrics.conversion)) },
  ];
  const byCampaign: Column<MetaCampaignRow>[] = [
    { id: 'name', header: 'Campaign', cell: (c) => <span className="block min-w-40 font-semibold [overflow-wrap:anywhere]">{c.name}</span> },
    { id: 'objective', header: 'Objective', cell: (c) => oneLine(objectiveLabel(c.objective)) },
    ...metricColumns<MetaCampaignRow>(r?.currency ?? '', false),
  ];

  const exportLink = (format: 'csv' | 'xlsx', label: string) => (
    <a href={metaExportHref(query, format)} download className={adminButtonClass('secondary', 'sm')}>
      <Download aria-hidden size={16} />
      {label}
    </a>
  );

  return (
    <>
      <PageHeader
        title="Campaign Reports"
        description="Meta’s results by day, week or month, by campaign and by platform, beside the PGDA enquiries the ads brought in. Meta CPL divides spend by Meta’s own lead count; website-lead CPL divides it by enquiries counted on the website."
        actions={r && hasData(r) && !backwards && (
          <>
            {exportLink('xlsx', 'Export Excel')}
            {exportLink('csv', 'Export CSV')}
          </>
        )}
      />
      {r && <ConnectionBanner status={r.status} canManage={canManage} />}
      <PeriodFilters period={period} timezone={r?.timezone ?? ''} campaigns={r?.campaigns} />
      {report.error && !r ? (
        <AdminError title="The report did not load" description={report.error} onRetry={report.reload} />
      ) : !r ? (
        <Loading />
      ) : !hasData(r) ? (
        <Panel title="Nothing to report yet">
          <AdminEmpty icon={<FileChartColumn aria-hidden size={32} strokeWidth={1.5} />} title={r.status.configured ? 'Waiting for the first sync' : 'Not connected'} description="Reports appear once Meta’s results have been copied into the CMS." />
        </Panel>
      ) : (
        <div aria-busy={report.loading} className={cn('space-y-6 transition-opacity', (report.loading || backwards) && 'opacity-55')}>
          {report.error && <AdminError title="The report did not refresh" description={`${report.error} The figures below are from before.`} onRetry={report.reload} />}
          <PeriodNote from={r.date_from} to={r.date_to} currency={r.currency} timezone={r.timezone} status={r.status} complete={r.complete} coverage={[r.coverage_from, r.coverage_to]} />
          <Figures totals={r.totals} reach={r.reach} currency={r.currency} />

          <Panel
            title="Over time"
            description={grain === 'weekly' ? 'Weeks start on Monday. Reach is shown by day only.' : grain === 'monthly' ? 'Reach is shown by day only.' : 'Open the table for every figure.'}
            actions={
              <div className="flex flex-wrap gap-2">
                <Segments label="Show per" value={grain} onChange={setGrain} options={GRAINS.map((g) => ({ ...g, disabled: g.value === 'daily' && !r.daily.length ? 'Daily figures cover a year or less' : undefined }))} />
                <Segments label="Measure" value={shown} onChange={setMeasure} options={MEASURES.map((m) => ({ ...m, disabled: m.value === 'reach' && grain !== 'daily' ? 'Reach is shown by day only' : undefined }))} />
              </div>
            }
          >
            <MeasureChart points={r[grain]} grain={grain} measure={shown} currency={r.currency} caption={`Meta Ads, ${grain}`} />
          </Panel>

          <Panel title="Website leads and Meta-reported leads" description="Kept apart: Meta counts its own lead results; website leads are PGDA enquiries whose link came from the campaign" padded={false}>
            <Wide label="Website leads and Meta-reported leads table">
              <DataTable caption="Website leads and Meta-reported leads by campaign" columns={versus} rows={r.campaigns} rowKey={(c) => c.id} empty={<AdminEmpty title="No campaigns in this period" />} />
            </Wide>
          </Panel>

          <Panel title="By campaign" padded={false}>
            <Wide label="Results by campaign table">
              <DataTable caption="Results by campaign" columns={byCampaign} rows={r.campaigns} rowKey={(c) => c.id} empty={<AdminEmpty title="No campaigns in this period" />} />
            </Wide>
          </Panel>

          <Panel title="Facebook and Instagram" description="Spend by platform, as Meta reports it. Website leads by platform need utm_source={{site_source_name}} in the ad’s link.">
            {r.platforms.length ? <PlatformBars r={r} /> : <AdminEmpty title="No platform figures in this period" />}
          </Panel>
        </div>
      )}
    </>
  );
}
