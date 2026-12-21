'use client';

import { useEffect, useRef, useState } from 'react';
import { Inbox, SearchX } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { FilterBar } from '@/components/admin/ui/FilterBar';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Pager } from '@/components/admin/ui/Pager';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { useToast } from '@/components/admin/ui/Toaster';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import { listEnquiries, type EnquiryQuery } from '@/lib/api/enquiries';
import { cn } from '@/lib/utils/cn';
import type { EnquiryItem, EnquiryPage, EnquirySource } from '@/types/admin';
import { EnquiryDetails } from './EnquiryDetails';
import { EnquiryTag, JobTag, SOURCE_LABELS, SOURCE_OPTIONS, STATUS_OPTIONS } from './status';

const EVERYTHING: EnquiryQuery = { search: '', status: '', source: '', page: 1 };
const FILTER = [{ value: '', label: 'All except spam' }, ...STATUS_OPTIONS];
const FORMS = [{ value: '', label: 'Every form' }, ...SOURCE_OPTIONS];

/** Enquiries from the website's forms: search, filter, read and handle. */
export function EnquiryInbox({ canManage, canHandleJobs, initialSource }: { canManage: boolean; canHandleJobs: boolean; initialSource: EnquirySource | '' }) {
  const notify = useToast();
  const [query, setQuery] = useState<EnquiryQuery>({ ...EVERYTHING, source: initialSource });
  const [search, setSearch] = useState('');
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ key: string; data: EnquiryPage | null; error: string | null }>({ key: '', data: null, error: null });
  // `visit` gives each opening its own form. The dialog stays mounted after closing, so it can return focus.
  const [details, setDetails] = useState<{ item: EnquiryItem; visit: number; open: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const key = `${version}:${JSON.stringify(query)}`;
  const loading = result.key !== key;
  const { data, error } = result;

  useEffect(() => {
    const controller = new AbortController();
    listEnquiries(query, controller.signal)
      .then((found) => {
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(found.total / found.page_size));
        // The last one on a page was deleted.
        if (query.page > lastPage) setQuery((q) => ({ ...q, page: lastPage }));
        else setResult({ key, data: found, error: null });
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setResult({ key, data: null, error: adminErrorMessage(e, 'The CMS server did not respond as expected.') });
      });
    return () => controller.abort();
  }, [key, query]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const reload = () => setVersion((v) => v + 1);
  const open = (item: EnquiryItem) => setDetails((d) => ({ item, visit: (d?.visit ?? 0) + 1, open: true }));
  const close = () => setDetails((d) => d && { ...d, open: false });
  const done = (message: string) => {
    close();
    reload();
    notify('success', message);
  };
  const clear = () => {
    clearTimeout(timer.current);
    setSearch('');
    setQuery(EVERYTHING);
  };

  const columns: Column<EnquiryItem>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (e) => (
        <button type="button" onClick={() => open(e)} className="cursor-pointer text-left font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
          {e.name}
        </button>
      ),
    },
    {
      id: 'about',
      header: 'Form',
      cell: (e) => (
        <>
          <span className="block">{SOURCE_LABELS[e.source] ?? e.source}</span>
          <span className="block max-w-[22rem] truncate text-base text-ink/75">{e.source === 'contact' ? e.company || e.message : e.profile}</span>
        </>
      ),
    },
    {
      id: 'contact',
      header: 'Contact',
      cell: (e) => (
        <>
          <span className="block">{e.mobile}</span>
          <span className="block text-base text-ink/75">{e.email}</span>
        </>
      ),
    },
    { id: 'received', header: 'Received', cell: (e) => formatDateTime(e.created_at) },
    { id: 'status', header: 'Status', cell: (e) => (
        <span className="inline-flex flex-wrap gap-1.5 @max-xl:justify-end">
          {/* Spam has no job to decide on. */}
          {!(e.job && e.status === 'new') && <EnquiryTag status={e.status} />}
          {e.job && e.status !== 'spam' && <JobTag state={e.job.state} />}
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Enquiries" description="Messages from the Contact page, PGDA enquiries, and jobs sent from the Careers page. Personal details: share them only with those who answer." />
      <Panel title={data && data.new > 0 ? `${data.new} waiting for an answer` : 'Received enquiries'} padded={false}>
        <FilterBar
          searchLabel="Search by name, number, email, company, message, profile or note"
          search={search}
          onSearch={(value) => {
            setSearch(value);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setQuery((q) => ({ ...q, search: value.trim(), page: 1 })), 300);
          }}
          filters={[
            { id: 'source', label: 'Form', value: query.source, options: FORMS },
            { id: 'status', label: 'Status', value: query.status, options: FILTER },
          ]}
          onFilter={(id, value) => setQuery((q) => ({ ...q, [id]: value, page: 1 }))}
          onClear={clear}
        />
        {error && !loading ? (
          <div className="p-4 sm:p-5">
            <AdminError title="The enquiries did not load" description={error} onRetry={reload} />
          </div>
        ) : (
          <div aria-busy={loading} className={cn('transition-opacity', loading && data && 'opacity-55')}>
            <DataTable
              caption="Enquiries"
              columns={columns}
              rows={data?.items ?? []}
              rowKey={(e) => e.id}
              loading={!data}
              empty={
                query.search || query.status || query.source ? (
                  <AdminEmpty
                    icon={<SearchX aria-hidden size={32} strokeWidth={1.5} />}
                    title="No enquiries match"
                    description="Try a different word, form or status."
                    action={<AdminButton onClick={clear}>Clear filters</AdminButton>}
                  />
                ) : (
                  <AdminEmpty icon={<Inbox aria-hidden size={32} strokeWidth={1.5} />} title="No enquiries yet" description="They appear here as soon as someone sends a form on the Contact, PGDA or Careers page." />
                )
              }
            />
            {data && <Pager noun={data.total === 1 ? 'enquiry' : 'enquiries'} page={data.page} pageSize={data.page_size} total={data.total} onChange={(page) => setQuery((q) => ({ ...q, page }))} />}
          </div>
        )}
      </Panel>
      {details && <EnquiryDetails key={details.visit} item={details.item} open={details.open} canManage={canManage} canHandleJobs={canHandleJobs} onClose={close} onDone={done} />}
    </>
  );
}
