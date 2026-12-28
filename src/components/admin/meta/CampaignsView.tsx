'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Megaphone, SearchX } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { SelectField, TextField } from '@/components/admin/ui/Field';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { metaReport } from '@/lib/api/meta';
import { cn } from '@/lib/utils/cn';
import type { MetaCampaignRow, MetaMetrics } from '@/types/admin';
import { Delivery, hasData, Loading } from './DashboardView';
import { count, deliveryOf, money, objectiveLabel, pct } from './format';
import { ConnectionBanner, PeriodFilters, PeriodNote, useLoad, usePeriod, Wide } from './shared';

/** A figure or short label that must not break across lines in a table cell. */
export const oneLine = (value: ReactNode) => <span className="whitespace-nowrap">{value}</span>;

/** The figure columns shared by campaigns, ad sets and ads. */
export function metricColumns<Row extends { metrics: MetaMetrics }>(currency: string, website = true): Column<Row>[] {
  const columns: Column<Row>[] = [
    { id: 'spend', header: 'Spend', align: 'right', cell: (r) => money(r.metrics.spend, currency) },
    { id: 'impressions', header: 'Impressions', align: 'right', cell: (r) => count(r.metrics.impressions) },
    { id: 'clicks', header: 'Link clicks', align: 'right', cell: (r) => count(r.metrics.link_clicks) },
    { id: 'ctr', header: 'CTR (link)', align: 'right', cell: (r) => pct(r.metrics.ctr) },
    { id: 'meta_leads', header: 'Meta leads', align: 'right', cell: (r) => count(r.metrics.meta_leads) },
    { id: 'meta_cpl', header: 'Meta CPL', align: 'right', cell: (r) => money(r.metrics.meta_cpl, currency) },
    ...(website
      ? ([
          { id: 'website_leads', header: 'Website leads', align: 'right', cell: (r) => count(r.metrics.website_leads) },
          { id: 'website_cpl', header: 'Website-lead CPL', align: 'right', cell: (r) => money(r.metrics.website_cpl, currency) },
        ] as Column<Row>[])
      : []),
  ];
  return columns.map((c) => ({ ...c, cell: (r: Row) => oneLine(c.cell(r)) }));
}

/** Every campaign of the ad account, with its figures for the period. Read-only. */
export function CampaignsView({ canManage }: { canManage: boolean }) {
  const period = usePeriod();
  const { query, backwards } = period;
  const report = useLoad((signal) => metaReport({ ...query, campaign: '' }, signal), backwards ? 'hold' : JSON.stringify({ ...query, campaign: '' }));
  const [search, setSearch] = useState('');
  const [delivery, setDelivery] = useState('');
  const r = report.data;

  const deliveries = r ? [...new Set(r.campaigns.map((c) => deliveryOf(c.status, c.effective_status).label))].sort() : [];
  const words = search.trim().toLowerCase();
  const rows = (r?.campaigns ?? []).filter(
    (c) => (!words || c.name.toLowerCase().includes(words) || c.id.includes(words)) && (!delivery || deliveryOf(c.status, c.effective_status).label === delivery),
  );
  const filtered = Boolean(words || delivery);

  const columns: Column<MetaCampaignRow>[] = [
    {
      id: 'name',
      header: 'Campaign',
      cell: (c) => (
        <div className="min-w-40">
          <Link href={`/admin/marketing/campaigns/${c.id}?date_from=${r?.date_from}&date_to=${r?.date_to}`} className="font-semibold underline-offset-4 [overflow-wrap:anywhere] hover:underline">
            {c.name}
          </Link>
          <p className="text-base text-ink/70 tabular-nums">ID {c.id}</p>
        </div>
      ),
    },
    { id: 'objective', header: 'Objective', cell: (c) => oneLine(objectiveLabel(c.objective)) },
    { id: 'status', header: 'Status', cell: (c) => <Delivery status={c.status} effective={c.effective_status} /> },
    { id: 'structure', header: 'Ad sets / ads', align: 'right', cell: (c) => oneLine(`${c.adsets} / ${c.ads}`) },
    ...metricColumns<MetaCampaignRow>(r?.currency ?? ''),
  ];

  return (
    <>
      <PageHeader title="Campaigns" description="The ad account’s campaigns as Meta last described them, with their results for the period. Open one for its ad sets and ads. Read-only." />
      {r && <ConnectionBanner status={r.status} canManage={canManage} />}
      <PeriodFilters period={period} timezone={r?.timezone ?? ''} />
      {report.error && !r ? (
        <AdminError title="The campaigns did not load" description={report.error} onRetry={report.reload} />
      ) : !r ? (
        <Loading />
      ) : (
        <div aria-busy={report.loading} className={cn('space-y-4 transition-opacity', (report.loading || backwards) && 'opacity-55')}>
          {report.error && <AdminError title="The campaigns did not refresh" description={`${report.error} The figures below are from before.`} onRetry={report.reload} />}
          {hasData(r) && <PeriodNote from={r.date_from} to={r.date_to} currency={r.currency} timezone={r.timezone} status={r.status} complete={r.complete} coverage={[r.coverage_from, r.coverage_to]} />}
          <Panel title={r.status.configured ? `${rows.length} ${rows.length === 1 ? 'campaign' : 'campaigns'}${filtered ? ' match' : ''}` : 'Campaigns'} padded={false}>
            <div className="flex flex-wrap items-end gap-3 border-b-2 border-ink px-4 py-3 sm:px-5">
              <TextField label="Search by name or ID" type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="grow basis-56 sm:max-w-80" />
              <SelectField
                label="Status"
                value={delivery}
                options={[{ value: '', label: 'Every status' }, ...deliveries.map((d) => ({ value: d, label: d }))]}
                onChange={(e) => setDelivery(e.target.value)}
                className="grow basis-40 sm:max-w-56"
              />
              {filtered && (
                <AdminButton
                  variant="quiet"
                  onClick={() => {
                    setSearch('');
                    setDelivery('');
                  }}
                >
                  Clear
                </AdminButton>
              )}
            </div>
            <Wide label="Campaigns table">
              <DataTable
                caption="Meta campaigns"
                columns={columns}
                rows={rows}
                rowKey={(c) => c.id}
                empty={
                  filtered ? (
                    <AdminEmpty icon={<SearchX aria-hidden size={32} strokeWidth={1.5} />} title="No campaigns match" description="Try another name, ID or status." />
                  ) : (
                    <AdminEmpty
                      icon={<Megaphone aria-hidden size={32} strokeWidth={1.5} />}
                      title={r.status.configured ? 'No campaigns synced yet' : 'Not connected'}
                      description={r.status.configured ? 'Campaigns appear after the first sync with Meta.' : 'Campaigns appear once the club’s Meta ad account is connected in Integration Settings.'}
                    />
                  )
                }
              />
            </Wide>
          </Panel>
        </div>
      )}
    </>
  );
}
