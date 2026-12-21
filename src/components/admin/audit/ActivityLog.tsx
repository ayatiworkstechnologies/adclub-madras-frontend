'use client';

import { ScrollText, SearchX } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { DataTable } from '@/components/admin/ui/DataTable';
import { FilterBar } from '@/components/admin/ui/FilterBar';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Pager } from '@/components/admin/ui/Pager';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { usePagedList } from '@/components/admin/ui/usePagedList';
import { listActivity, type AuditQuery } from '@/lib/api/audit';
import { cn } from '@/lib/utils/cn';
import type { AuditFilters } from '@/types/admin';
import { activityColumns } from './columns';

const EVERYTHING: AuditQuery = { search: '', administrator: '', module: '', action: '', days: '', page: 1 };
const PERIODS = [
  { value: '', label: 'Any time' },
  { value: '1', label: 'Today' },
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

/** Who did what, and when. Entries can only be read. */
export function ActivityLog({ choices }: { choices: AuditFilters }) {
  const list = usePagedList(listActivity, EVERYTHING);
  const { data, error, loading, query } = list;
  return (
    <>
      <PageHeader title="Audit Logs" description="Every change made in the CMS. Entries cannot be edited or deleted." />
      <Panel title="Activity" padded={false}>
        <FilterBar
          searchLabel="Search by name, action, module or title"
          search={list.search}
          onSearch={list.type}
          filters={[
            { id: 'administrator', label: 'Administrator', value: query.administrator, options: [{ value: '', label: 'Everyone' }, ...choices.administrators] },
            { id: 'module', label: 'Module', value: query.module, options: [{ value: '', label: 'Every module' }, ...choices.modules] },
            { id: 'action', label: 'Action', value: query.action, options: [{ value: '', label: 'Every action' }, ...choices.actions] },
            { id: 'days', label: 'Period', value: query.days, options: PERIODS },
          ]}
          onFilter={list.filter}
          onClear={list.clear}
        />
        {error ? (
          <div className="p-4 sm:p-5">
            <AdminError title="The activity log did not load" description={error} onRetry={list.reload} />
          </div>
        ) : (
          <div aria-busy={loading} className={cn('transition-opacity', loading && data && 'opacity-55')}>
            <DataTable
              caption="Activity, newest first"
              columns={activityColumns}
              rows={data?.items ?? []}
              rowKey={(a) => a.id}
              loading={!data}
              empty={
                list.filtered ? (
                  <AdminEmpty
                    icon={<SearchX aria-hidden size={32} strokeWidth={1.5} />}
                    title="No activity matches"
                    description="Try a different word, person, module or period."
                    action={<AdminButton onClick={list.clear}>Clear filters</AdminButton>}
                  />
                ) : (
                  <AdminEmpty icon={<ScrollText aria-hidden size={32} strokeWidth={1.5} />} title="No activity yet" description="Changes appear here as soon as someone makes them." />
                )
              }
            />
            {data && <Pager noun={data.total === 1 ? 'entry' : 'entries'} page={data.page} pageSize={data.page_size} total={data.total} onChange={list.turn} />}
          </div>
        )}
      </Panel>
    </>
  );
}
