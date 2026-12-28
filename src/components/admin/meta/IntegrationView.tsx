'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Copy, RefreshCw } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { SelectField } from '@/components/admin/ui/Field';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { Skeleton } from '@/components/admin/ui/Skeleton';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { Tag, type TagTone } from '@/components/admin/ui/Tag';
import { useToast } from '@/components/admin/ui/Toaster';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import { linkMetaCampaign, metaIntegration, syncMetaNow, unlinkMetaCampaign } from '@/lib/api/meta';
import type { MetaConnection, MetaIntegration, MetaState, MetaSyncRun } from '@/types/admin';
import { formatDay } from '../pgda/leads';
import { CredentialsForm } from './CredentialsForm';
import { ConnectionBanner, useLoad } from './shared';

const STATES: Record<MetaState, { label: string; tone: TagTone }> = {
  not_configured: { label: 'Not connected', tone: 'muted' },
  never_synced: { label: 'Waiting for first sync', tone: 'attention' },
  syncing: { label: 'Syncing', tone: 'attention' },
  connected: { label: 'Connected', tone: 'positive' },
  needs_reconnecting: { label: 'Needs a new token', tone: 'danger' },
  error: { label: 'Last sync failed', tone: 'danger' },
};
const RUN_STATUS: Record<MetaSyncRun['status'], { label: string; tone: TagTone }> = {
  running: { label: 'Running', tone: 'attention' },
  succeeded: { label: 'Done', tone: 'positive' },
  partial: { label: 'Partly done', tone: 'attention' },
  failed: { label: 'Failed', tone: 'danger' },
};
const RUN_KIND = { scheduled: 'Scheduled', manual: 'Sync Now', backfill: 'History' } as const;

const when = (iso: string | null) => (iso ? formatDateTime(iso) : '—');

function Facts({ status }: { status: MetaConnection }) {
  const a = status.account;
  const rows: [string, ReactNode][] = [
    ['Status', <Tag key="s" tone={STATES[status.state].tone}>{STATES[status.state].label}</Tag>],
    ['Ad account', a ? `${a.name || 'Unnamed'} (${a.id}), ${a.status}` : status.configured ? 'Saved, not read from Meta yet' : 'Not set'],
    ['Currency and time zone', a ? `${a.currency || '—'}, ${a.timezone || '—'}` : '—'],
    ['Meta API version', status.api_version],
    ['Last full sync', when(status.last_success_at)],
    ['Last attempt', when(status.last_attempt_at)],
    ['Results stored', status.coverage_from && status.coverage_to ? `${formatDay(status.coverage_from)} to ${formatDay(status.coverage_to)}` : 'None yet'],
    ['Token permissions', status.scopes ? status.scopes.join(', ') || 'None' : 'Not checked (needs the app ID and app secret)'],
    ['Token expires', status.token_never_expires ? 'Never' : when(status.token_expires_at)],
  ];
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
      {rows.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="font-semibold">{term}</dt>
          <dd className="[overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Setup() {
  return (
    <ol className="list-decimal space-y-2 pl-6">
      <li>In the club’s Meta Business portfolio, create a Business-type app with the Marketing API, and turn on “Require app secret”.</li>
      <li>Add a system user (Employee role). Give it the ad account with “View performance” only, and give it the app.</li>
      <li>Generate the system user’s token with the ads_read permission only.</li>
      <li>An admin enters the ad account ID, the token, and the app ID and secret under Meta details, below. They are checked with Meta, then stored encrypted on the server.</li>
      <li>Press Sync now. To load more history, the server administrator runs <code className="font-mono">python -m scripts.meta_sync --since YYYY-MM-DD</code>.</li>
    </ol>
  );
}

/** Integration Settings: the connection, Sync Now, the history of syncs and the links from website campaigns. */
export function IntegrationView() {
  const notify = useToast();
  const settings = useLoad((signal) => metaIntegration(signal), 'settings');
  const [busy, setBusy] = useState<string | null>(null);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const s = settings.data;
  const running = s?.status.running ?? false;

  // While a sync runs, look again every few seconds.
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(settings.reload, 4000);
    return () => clearInterval(timer);
  }, [running, settings.reload]);

  const act = async (key: string, action: () => Promise<MetaIntegration | unknown>, done: string) => {
    setBusy(key);
    try {
      const result = await action();
      if (result && typeof result === 'object' && 'status' in result) settings.setData(result as MetaIntegration);
      else settings.reload();
      notify('success', done);
    } catch (e) {
      notify('error', adminErrorMessage(e, 'That did not work. Try again.'));
    } finally {
      setBusy(null);
    }
  };

  const runColumns: Column<MetaSyncRun>[] = [
    { id: 'started', header: 'Started', cell: (r) => formatDateTime(r.started_at) },
    { id: 'kind', header: 'Kind', cell: (r) => `${RUN_KIND[r.kind]}${r.requested_by ? `, by ${r.requested_by}` : ''}` },
    { id: 'period', header: 'Days', cell: (r) => `${formatDay(r.date_from)} to ${formatDay(r.date_to)}` },
    { id: 'status', header: 'Result', cell: (r) => <Tag tone={RUN_STATUS[r.status].tone}>{RUN_STATUS[r.status].label}</Tag> },
    { id: 'rows', header: 'Rows', align: 'right', cell: (r) => r.rows.toLocaleString('en-IN') },
    { id: 'message', header: 'Message', cell: (r) => <span className="[overflow-wrap:anywhere]">{r.message || '—'}</span> },
  ];

  return (
    <>
      <PageHeader
        title="Integration Settings"
        description="The connection to the club’s Meta ad account. It only reads results: it cannot create, pause or change ads. The access token stays on the server and is never shown here."
        actions={
          s?.status.configured && (
            <AdminButton variant="primary" busy={busy === 'sync' || running} busyLabel={running ? 'Syncing…' : 'Starting…'} onClick={() => act('sync', syncMetaNow, 'Sync started. The last 7 days are being fetched again.')}>
              <RefreshCw aria-hidden size={18} />
              Sync now
            </AdminButton>
          )
        }
      />
      {settings.error && !s ? (
        <AdminError title="The settings did not load" description={settings.error} onRetry={settings.reload} />
      ) : !s ? (
        <div aria-busy className="space-y-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-40" />
        </div>
      ) : (
        <div className="space-y-6">
          {s.status.state !== 'not_configured' && <ConnectionBanner status={s.status} canManage={false} />}
          <Panel title="Connection">
            <Facts status={s.status} />
            {s.status.warnings.length > 0 && (
              <ul className="mt-4 space-y-1 border-t-2 border-ink/10 pt-3">
                {s.status.warnings.map((w) => (
                  <li key={w} className="font-semibold">
                    {w}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {!s.status.configured && (
            <Panel title="Connecting the ad account" description="Done once, by an admin of the club’s Meta Business portfolio">
              <Setup />
            </Panel>
          )}

          <CredentialsForm onChanged={settings.reload} />

          <Panel title="Link parameters for the ads" description="Paste into each Meta ad: Ad > Destination > URL parameters. Meta fills in the names and IDs, so website leads match their campaign, ad set and ad.">
            <div className="flex flex-wrap items-start gap-3">
              <code className="block min-w-0 grow border-2 border-ink/20 bg-ivory p-3 font-mono text-base [overflow-wrap:anywhere]">{s.url_parameters}</code>
              <AdminButton
                size="sm"
                onClick={() =>
                  navigator.clipboard
                    .writeText(s.url_parameters)
                    .then(() => notify('success', 'Copied'))
                    .catch(() => notify('error', 'Copying was blocked. Select the text and copy it instead.'))
                }
              >
                <Copy aria-hidden size={16} />
                Copy
              </AdminButton>
            </div>
          </Panel>

          <Panel title="Website campaigns without a Meta link" description="utm_campaign values on PGDA enquiries that match no Meta campaign. Link one if it came from a Meta ad.">
            {s.unlinked.length === 0 ? (
              <AdminEmpty title="Every website campaign is matched" description="New values appear here when an enquiry arrives from a link without a Meta campaign ID." />
            ) : (
              <ul className="divide-y-2 divide-ink/10">
                {s.unlinked.map((u) => (
                  <li key={u.utm_campaign} className="flex flex-wrap items-end gap-3 py-3 first:pt-0">
                    <div className="min-w-0 grow basis-48">
                      <p className="font-semibold [overflow-wrap:anywhere]">{u.utm_campaign}</p>
                      <p className="text-base text-ink/70">
                        {u.leads} {u.leads === 1 ? 'enquiry' : 'enquiries'}
                      </p>
                    </div>
                    <SelectField
                      label="Meta campaign"
                      value={picked[u.utm_campaign] ?? ''}
                      options={[{ value: '', label: s.campaigns.length ? 'Choose a campaign' : 'No campaigns synced yet' }, ...s.campaigns.map((c) => ({ value: c.id, label: c.name || c.id }))]}
                      onChange={(e) => setPicked((p) => ({ ...p, [u.utm_campaign]: e.target.value }))}
                      className="grow basis-56 sm:max-w-80"
                    />
                    <AdminButton
                      disabled={!picked[u.utm_campaign]}
                      busy={busy === `link:${u.utm_campaign}`}
                      busyLabel="Linking…"
                      onClick={() => act(`link:${u.utm_campaign}`, () => linkMetaCampaign(u.utm_campaign, picked[u.utm_campaign]), `Linked “${u.utm_campaign}”`)}
                    >
                      Link
                    </AdminButton>
                  </li>
                ))}
              </ul>
            )}
            {s.links.length > 0 && (
              <div className="mt-5 border-t-2 border-ink pt-4">
                <h3 className="mb-2 text-lg font-bold">Linked by hand</h3>
                <ul className="divide-y-2 divide-ink/10">
                  {s.links.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        <strong>{l.utm_campaign}</strong> to {l.campaign_name || `campaign ${l.campaign_id}`}
                      </span>
                      <AdminButton size="sm" variant="quiet" busy={busy === `unlink:${l.id}`} busyLabel="Removing…" onClick={() => act(`unlink:${l.id}`, () => unlinkMetaCampaign(l.id), `Removed the link for “${l.utm_campaign}”`)}>
                        Remove
                      </AdminButton>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>

          <Panel title="Recent syncs" description="Every 3 hours, and each Sync Now. A failed sync keeps the figures from before." padded={false}>
            <DataTable caption="Recent syncs with Meta" columns={runColumns} rows={s.runs} rowKey={(r) => r.id} empty={<AdminEmpty title="No syncs yet" />} />
          </Panel>
        </div>
      )}
    </>
  );
}
