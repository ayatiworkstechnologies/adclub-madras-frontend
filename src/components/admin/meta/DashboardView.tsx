'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Megaphone } from 'lucide-react';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { Skeleton } from '@/components/admin/ui/Skeleton';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { Tag } from '@/components/admin/ui/Tag';
import { metaReport } from '@/lib/api/meta';
import { cn } from '@/lib/utils/cn';
import type { MetaMetrics, MetaReport } from '@/types/admin';
import { ValueBars, type Grain } from '../pgda/ReportCharts';
import { count, deliveryOf, money, objectiveLabel, pct } from './format';
import { ConnectionBanner, Kpi, MEASURES, MeasureChart, PeriodFilters, PeriodNote, Segments, useLoad, usePeriod, type Measure } from './shared';

/** True once Meta has sent anything for this account: the screens then show figures. */
export const hasData = (r: MetaReport) => Boolean(r.coverage_from) || r.campaigns.length > 0;

/** The figures from Meta, and the website's own, side by side but never added together. */
export function Figures({ totals: t, reach, currency: c }: { totals: MetaMetrics; reach: number | null; currency: string }) {
  return (
    <div className="space-y-6">
      <section aria-labelledby="from-meta">
        <h2 id="from-meta" className="mb-3 text-[1.375rem] leading-tight font-bold normal-case not-italic">
          Reported by Meta
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi hero label="Spend" value={money(t.spend, c)} />
          <Kpi label="Reach" value={count(reach)} note={reach === null ? 'Not available for this period yet' : 'People who saw an ad at least once'} />
          <Kpi label="Impressions" value={count(t.impressions)} />
          <Kpi label="Link clicks" value={count(t.link_clicks)} />
          <Kpi label="CTR (link)" value={pct(t.ctr)} note="Link clicks ÷ impressions" />
          <Kpi label="CPC (link)" value={money(t.cpc, c)} note="Spend ÷ link clicks" />
          <Kpi label="Meta-reported leads" value={count(t.meta_leads)} note="Meta’s Leads result" />
          <Kpi label="Meta CPL" value={money(t.meta_cpl, c)} note="Spend ÷ Meta-reported leads" />
        </div>
      </section>
      <section aria-labelledby="from-website">
        <h2 id="from-website" className="mb-3 text-[1.375rem] leading-tight font-bold normal-case not-italic">
          Counted on the website
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi label="Website leads" value={count(t.website_leads)} note="PGDA enquiries that came from these Meta ads" />
          <Kpi label="Contacted" value={count(t.contacted)} note="Website leads now marked Contacted" />
          <Kpi label="Follow-up" value={count(t.follow_up)} note="Website leads now marked Follow-up" />
          <Kpi label="Applied" value={count(t.applied)} note="Website leads now marked Applied" />
          <Kpi label="Enrolled" value={count(t.enrolled)} note="Website leads now marked Enrolled" />
          <Kpi label="Website-lead CPL" value={money(t.website_cpl, c)} note="Spend ÷ website leads" />
          <Kpi label="Cost per enrolment" value={money(t.cost_per_enrolment, c)} note="Spend ÷ enrolled" />
          <Kpi label="Enrolment conversion" value={pct(t.conversion)} note="Enrolled ÷ website leads" />
        </div>
      </section>
    </div>
  );
}

/** Spend per platform, with the other figures in the tooltip and the table. */
export function PlatformBars({ r }: { r: MetaReport }) {
  return (
    <ValueBars
      caption="Results by platform"
      format={(v) => money(v, r.currency)}
      rows={r.platforms.map((p) => ({
        key: p.key,
        label: p.label,
        value: p.metrics.spend,
        title: `${money(p.metrics.spend, r.currency)} spent`,
        lines: [`${count(p.metrics.impressions)} impressions`, `${count(p.metrics.link_clicks)} link clicks`, `${count(p.metrics.meta_leads)} Meta leads`],
        aria: `${p.label}: ${money(p.metrics.spend, r.currency)} spent, ${count(p.metrics.link_clicks)} link clicks, ${count(p.metrics.meta_leads)} Meta leads`,
      }))}
      head={['Platform', 'Spend', 'Impressions', 'Link clicks', 'CTR (link)', 'CPC (link)', 'Meta leads', 'Meta CPL', 'Website leads']}
      cells={r.platforms.map((p) => [p.label, money(p.metrics.spend, r.currency), count(p.metrics.impressions), count(p.metrics.link_clicks), pct(p.metrics.ctr), money(p.metrics.cpc, r.currency), count(p.metrics.meta_leads), money(p.metrics.meta_cpl, r.currency), p.metrics.website_leads])}
    />
  );
}

export function Delivery({ status, effective }: { status: string; effective: string }) {
  const d = deliveryOf(status, effective);
  return <Tag tone={d.tone}>{d.label}</Tag>;
}

export function Loading() {
  return (
    <div aria-busy className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}

/** Meta Ads Dashboard: the period's figures, the trend, the platforms and the leading campaigns. */
export function DashboardView({ canManage }: { canManage: boolean }) {
  const period = usePeriod();
  const { query, backwards } = period;
  const report = useLoad((signal) => metaReport(query, signal), backwards ? 'hold' : JSON.stringify(query));
  const [measure, setMeasure] = useState<Measure>('spend');
  const r = report.data;
  const grain: Grain = r && r.daily.length && r.daily.length <= 92 ? 'daily' : 'weekly';

  return (
    <>
      <PageHeader
        title="Meta Ads Dashboard"
        description="Results of the club’s Facebook and Instagram ads, copied from Meta every 3 hours, next to the PGDA enquiries those ads brought in. Read-only: nothing here changes the ads."
      />
      {r && <ConnectionBanner status={r.status} canManage={canManage} />}
      <PeriodFilters period={period} timezone={r?.timezone ?? ''} campaigns={r?.campaigns} />

      {report.error && !r ? (
        <AdminError title="The dashboard did not load" description={report.error} onRetry={report.reload} />
      ) : !r ? (
        <Loading />
      ) : !hasData(r) ? (
        <Panel title="No Meta figures yet">
          <AdminEmpty
            icon={<Megaphone aria-hidden size={32} strokeWidth={1.5} />}
            title={r.status.configured ? 'Waiting for the first sync' : 'Not connected'}
            description={r.status.configured ? 'Figures appear after the first sync with Meta.' : 'Figures appear once the club’s Meta ad account is connected in Integration Settings.'}
          />
        </Panel>
      ) : (
        <div aria-busy={report.loading} className={cn('space-y-6 transition-opacity', (report.loading || backwards) && 'opacity-55')}>
          {report.error && <AdminError title="The dashboard did not refresh" description={`${report.error} The figures below are from before.`} onRetry={report.reload} />}
          <PeriodNote from={r.date_from} to={r.date_to} currency={r.currency} timezone={r.timezone} status={r.status} complete={r.complete} coverage={[r.coverage_from, r.coverage_to]} />
          <Figures totals={r.totals} reach={r.reach} currency={r.currency} />

          <Panel
            title="Over time"
            description={`${grain === 'daily' ? 'Daily' : 'Weekly, weeks from Monday'}. Choose one measure at a time.`}
            actions={<Segments label="Measure" value={measure} onChange={setMeasure} options={MEASURES.map((m) => ({ ...m, disabled: m.value === 'reach' && grain !== 'daily' ? 'Reach is shown by day only' : undefined }))} />}
          >
            <MeasureChart points={r[grain]} grain={grain} measure={measure === 'reach' && grain !== 'daily' ? 'spend' : measure} currency={r.currency} caption="Meta Ads over time" />
          </Panel>

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel title="Facebook and Instagram" description="Spend by platform, as Meta reports it">
              {r.platforms.length ? <PlatformBars r={r} /> : <AdminEmpty title="No platform figures in this period" />}
            </Panel>
            <Panel
              title="Leading campaigns"
              description="By spend in the period"
              actions={<Link href="/admin/marketing/campaigns" className="font-semibold underline underline-offset-4">All campaigns</Link>}
              padded={false}
            >
              {r.campaigns.length ? (
                <ul className="divide-y-2 divide-ink/10">
                  {r.campaigns.slice(0, 5).map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 sm:px-5">
                      <div className="min-w-0">
                        <Link href={`/admin/marketing/campaigns/${c.id}?date_from=${r.date_from}&date_to=${r.date_to}`} className="font-semibold underline-offset-4 [overflow-wrap:anywhere] hover:underline">
                          {c.name}
                        </Link>
                        <p className="text-base text-ink/70">
                          {objectiveLabel(c.objective)}, {count(c.metrics.website_leads)} website {c.metrics.website_leads === 1 ? 'lead' : 'leads'}, {count(c.metrics.meta_leads)} Meta leads
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Delivery status={c.status} effective={c.effective_status} />
                        <span className="font-bold tabular-nums">{money(c.metrics.spend, r.currency)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <AdminEmpty title="No campaigns yet" />
              )}
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
