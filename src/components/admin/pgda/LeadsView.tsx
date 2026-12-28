'use client';

import { useCallback, useEffect, useState } from 'react';
import { ContactRound, Download, SearchX } from 'lucide-react';
import { AdminButton, adminButtonClass } from '@/components/admin/ui/Button';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { TextField } from '@/components/admin/ui/Field';
import { FilterBar } from '@/components/admin/ui/FilterBar';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Pager } from '@/components/admin/ui/Pager';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { Tag } from '@/components/admin/ui/Tag';
import { useToast } from '@/components/admin/ui/Toaster';
import { usePagedList } from '@/components/admin/ui/usePagedList';
import { formatDateTime } from '@/lib/admin/format';
import { leadFilterChoices, leadsExportHref, listLeads, listStaff, NONE, type LeadQuery } from '@/lib/api/pgda';
import { cn } from '@/lib/utils/cn';
import type { LeadFilterChoices, LeadItem, StaffMember } from '@/types/admin';
import { LeadDetails } from './LeadDetails';
import { campaignLabel, formatDay, isDirect, isOpen, LEAD_STATUS_OPTIONS, LeadTag, sourceLabel, todayInIndia } from './leads';

const EVERYTHING: LeadQuery = { search: '', lead_status: '', source: '', campaign: '', assigned: '', date_from: '', date_to: '', page: 1 };

/** A filter's choices: real values first, then the empty one under its own name. */
const choicesOf = (values: string[], all: string, label: (value: string) => string) => [
  { value: '', label: all },
  ...values.map((v) => ({ value: v || NONE, label: label(v) })),
];

/** PGDA enquiries as leads: who they are, where they came from, and where they stand. */
export function LeadsView({ canManage }: { canManage: boolean }) {
  const notify = useToast();
  const list = usePagedList(useCallback((query: LeadQuery, signal: AbortSignal) => listLeads(query, signal), []), EVERYTHING);
  const { query, data, error, loading } = list;
  const [choices, setChoices] = useState<LeadFilterChoices>({ sources: [], campaigns: [] });
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [details, setDetails] = useState<{ id: number; name: string; visit: number; open: boolean } | null>(null);
  const today = todayInIndia();

  // The filters' choices come from the leads themselves, read when the screen opens.
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([leadFilterChoices(controller.signal), listStaff(controller.signal)])
      .then(([found, people]) => {
        setChoices(found);
        setStaff(people);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const backwards = query.date_from !== '' && query.date_to !== '' && query.date_from > query.date_to;
  const open = (lead: LeadItem) => setDetails((d) => ({ id: lead.id, name: lead.name, visit: (d?.visit ?? 0) + 1, open: true }));
  const close = () => setDetails((d) => d && { ...d, open: false });

  const columns: Column<LeadItem>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (lead) => (
        <>
          <button type="button" onClick={() => open(lead)} className="cursor-pointer text-left font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
            {lead.name}
          </button>
          <span className="block max-w-[18rem] truncate text-base text-ink/75">{lead.profile}</span>
        </>
      ),
    },
    {
      id: 'campaign',
      header: 'Campaign',
      cell: (lead) =>
        isDirect(lead.campaign) ? (
          <span className="text-ink/75">{sourceLabel('')}</span>
        ) : (
          <>
            <span className="block">
              {sourceLabel(lead.campaign.source)}
              {lead.campaign.medium && <span className="text-ink/75"> / {lead.campaign.medium}</span>}
            </span>
            <span className="block max-w-[18rem] truncate text-base text-ink/75">{campaignLabel(lead.campaign.campaign)}</span>
          </>
        ),
    },
    { id: 'status', header: 'Status', cell: (lead) => <LeadTag status={lead.lead_status} /> },
    {
      id: 'owner',
      header: 'Follow-up',
      cell: (lead) => (
        <>
          <span className="block">{lead.assigned_to?.full_name ?? <span className="text-ink/75">Not assigned</span>}</span>
          {lead.follow_up_on && (
            <span className="flex flex-wrap items-center gap-1.5 text-base @max-xl:justify-end">
              {formatDay(lead.follow_up_on)}
              {isOpen(lead.lead_status) && lead.follow_up_on <= today && <Tag tone="danger">{lead.follow_up_on === today ? 'Today' : 'Overdue'}</Tag>}
            </span>
          )}
        </>
      ),
    },
    { id: 'received', header: 'Received', cell: (lead) => formatDateTime(lead.created_at) },
  ];

  const exportLink = (format: 'csv' | 'xlsx', label: string) => (
    <a href={leadsExportHref(query, format)} download className={adminButtonClass('secondary', 'sm')} aria-disabled={backwards || undefined}>
      <Download aria-hidden size={16} />
      {label}
    </a>
  );

  return (
    <>
      <PageHeader
        title="PGDA Leads"
        description="Everyone who sent the enquiry form on the PGDA page, with the campaign that brought them. Spam is left out. Personal details: share them only with those who follow up."
      />
      <Panel
        title={data ? `${data.total} ${data.total === 1 ? 'lead' : 'leads'}${list.filtered ? ' match' : ''}` : 'Leads'}
        padded={false}
        actions={canManage && data && data.total > 0 && !backwards && <div className="flex flex-wrap gap-2">{exportLink('csv', 'Export CSV')}{exportLink('xlsx', 'Export Excel')}</div>}
      >
        <FilterBar
          searchLabel="Search by name, number, email, profile, campaign or note"
          search={list.search}
          onSearch={list.type}
          filters={[
            { id: 'lead_status', label: 'Status', value: query.lead_status, options: [{ value: '', label: 'Every status' }, ...LEAD_STATUS_OPTIONS] },
            { id: 'source', label: 'Source', value: query.source, options: choicesOf(choices.sources, 'Every source', sourceLabel) },
            { id: 'campaign', label: 'Campaign', value: query.campaign, options: choicesOf(choices.campaigns, 'Every campaign', campaignLabel) },
            {
              id: 'assigned',
              label: 'Assigned to',
              value: query.assigned,
              options: [{ value: '', label: 'Anyone' }, { value: NONE, label: 'Not assigned' }, ...staff.map((s) => ({ value: String(s.id), label: s.full_name }))],
            },
          ]}
          onFilter={list.filter}
          onClear={list.clear}
          extraChosen={(query.date_from ? 1 : 0) + (query.date_to ? 1 : 0)}
        >
          <TextField label="Received from" type="date" value={query.date_from} max={query.date_to || undefined} onChange={(e) => list.filter('date_from', e.target.value)} className="sm:max-w-44 sm:basis-36" />
          <TextField
            label="Received to"
            type="date"
            value={query.date_to}
            min={query.date_from || undefined}
            error={backwards ? 'Pick a day on or after the start' : undefined}
            onChange={(e) => list.filter('date_to', e.target.value)}
            className="sm:max-w-44 sm:basis-36"
          />
        </FilterBar>
        {error && !loading ? (
          <div className="p-4 sm:p-5">
            <AdminError title="The leads did not load" description={error} onRetry={list.reload} />
          </div>
        ) : (
          <div aria-busy={loading} className={cn('transition-opacity', loading && data && 'opacity-55')}>
            <DataTable
              caption="PGDA leads"
              columns={columns}
              rows={data?.items ?? []}
              rowKey={(lead) => lead.id}
              loading={!data}
              empty={
                list.filtered ? (
                  <AdminEmpty
                    icon={<SearchX aria-hidden size={32} strokeWidth={1.5} />}
                    title="No leads match"
                    description="Try a different word, status, campaign or period."
                    action={<AdminButton onClick={list.clear}>Clear filters</AdminButton>}
                  />
                ) : (
                  <AdminEmpty icon={<ContactRound aria-hidden size={32} strokeWidth={1.5} />} title="No leads yet" description="They appear here as soon as someone sends the enquiry form on the PGDA page." />
                )
              }
            />
            {data && <Pager noun={data.total === 1 ? 'lead' : 'leads'} page={data.page} pageSize={data.page_size} total={data.total} onChange={list.turn} />}
          </div>
        )}
      </Panel>
      {details && (
        <LeadDetails
          key={details.visit}
          id={details.id}
          name={details.name}
          open={details.open}
          canManage={canManage}
          staff={staff}
          onClose={close}
          onChanged={(message) => {
            list.reload();
            notify('success', message);
          }}
        />
      )}
    </>
  );
}
