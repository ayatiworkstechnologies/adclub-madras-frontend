'use client';

import { useMemo, useState } from 'react';
import { SearchX } from 'lucide-react';
import type { MediaItem } from '@/types/admin';
import { MediaField, MediaPicker } from './media/MediaPicker';
import { AdminButton } from './ui/Button';
import { DataTable, type Column, type Sort } from './ui/DataTable';
import { ConfirmDialog } from './ui/Dialog';
import { CheckboxField, SelectField, TextAreaField, TextField } from './ui/Field';
import { FilterBar } from './ui/FilterBar';
import { PageHeader } from './ui/PageHeader';
import { Pager } from './ui/Pager';
import { Panel } from './ui/Panel';
import { AdminEmpty, AdminError } from './ui/States';
import { Tag } from './ui/Tag';
import { useToast } from './ui/Toaster';

interface Row {
  id: number;
  name: string;
  status: 'Draft' | 'Published';
}

const ROWS: Row[] = Array.from({ length: 43 }, (_, i) => ({ id: i + 1, name: `Sample row ${i + 1}`, status: i % 3 ? 'Published' : 'Draft' }));
const PAGE_SIZE = 5;

const columns: Column<Row>[] = [
  { id: 'id', header: 'Number', sortable: true, cell: (r) => r.id },
  { id: 'name', header: 'Name', cell: (r) => <span className="font-semibold">{r.name}</span> },
  { id: 'status', header: 'Status', align: 'right', cell: (r) => <Tag tone={r.status === 'Published' ? 'positive' : 'neutral'}>{r.status}</Tag> },
];

const STATUSES = [
  { value: '', label: 'All statuses' },
  { value: 'Draft', label: 'Draft' },
  { value: 'Published', label: 'Published' },
];

/** Every CMS component in use, on sample rows. Copy from here when building a module. */
export function UiReference({ canUpload, canPublish }: { canUpload: boolean; canPublish: boolean }) {
  const notify = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState<Sort>({ id: 'id', direction: 'asc' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [image, setImage] = useState<MediaItem | null>(null);
  const [picked, setPicked] = useState<MediaItem[]>([]);
  const [picking, setPicking] = useState(false);

  const rows = useMemo(() => {
    const found = ROWS.filter((r) => r.name.toLowerCase().includes(search.trim().toLowerCase()) && (!status || r.status === status));
    return sort.direction === 'asc' ? found : found.reverse();
  }, [search, status, sort]);

  const clear = () => {
    setSearch('');
    setStatus('');
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title="Component reference"
        description="Sample data, shown in development only."
        actions={
          <>
            <AdminButton onClick={() => setLoading((l) => !l)}>{loading ? 'Show rows' : 'Show loading'}</AdminButton>
            <AdminButton variant="primary" onClick={() => notify('success', 'Changes saved')}>
              Show success
            </AdminButton>
          </>
        }
      />
      <div className="space-y-6 lg:space-y-8">
        <Panel title="Table" padded={false}>
          <FilterBar
            searchLabel="Search by name"
            search={search}
            onSearch={(v) => {
              setSearch(v);
              setPage(1);
            }}
            filters={[{ id: 'status', label: 'Status', value: status, options: STATUSES }]}
            onFilter={(_, v) => {
              setStatus(v);
              setPage(1);
            }}
            onClear={clear}
          />
          <DataTable
            caption="Sample rows"
            columns={columns}
            rows={rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
            rowKey={(r) => r.id}
            loading={loading}
            sort={sort}
            onSort={setSort}
            empty={
              <AdminEmpty
                icon={<SearchX aria-hidden size={32} strokeWidth={1.5} />}
                title="No rows match"
                description="Try a different name or status."
                action={<AdminButton onClick={clear}>Clear filters</AdminButton>}
              />
            }
          />
          <Pager noun="rows" page={page} pageSize={PAGE_SIZE} total={rows.length} onChange={setPage} />
        </Panel>

        <Panel title="Form">
          <form
            noValidate
            className="grid gap-5 @2xl:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              setShowErrors(true);
            }}
          >
            <TextField label="Title" required hint="Shown on the website." error={showErrors ? 'Enter a title' : undefined} />
            <SelectField label="Status" options={STATUSES.slice(1)} />
            <TextAreaField label="Summary" required={false} className="@2xl:col-span-2" />
            <CheckboxField label="Feature on the homepage" hint="Up to four at a time." />
            <div className="flex flex-wrap justify-end gap-3 @2xl:col-span-2">
              <AdminButton variant="danger" onClick={() => setConfirming(true)}>
                Delete
              </AdminButton>
              <AdminButton type="submit" variant="primary">
                Save draft
              </AdminButton>
            </div>
          </form>
        </Panel>

        <Panel title="Media picker" description="These choose from the real media library.">
          <div className="grid gap-5 @2xl:grid-cols-2">
            <MediaField label="Cover image" hint="One image, stored by id." value={image} onChange={setImage} canUpload={canUpload} canPublish={canPublish} />
            <div>
              <p className="mb-1 font-semibold">Several files</p>
              <AdminButton onClick={() => setPicking(true)}>Choose files</AdminButton>
              <p className="mt-2">{picked.length > 0 ? picked.map((p) => p.title).join(', ') : 'Nothing chosen'}</p>
            </div>
          </div>
          <MediaPicker multiple open={picking} onClose={() => setPicking(false)} onSelect={setPicked} canUpload={canUpload} canPublish={canPublish} />
        </Panel>

        <AdminError title="The list did not load" description="The CMS server did not respond as expected." onRetry={() => notify('error', 'Still not responding')} />
      </div>
      <ConfirmDialog
        open={confirming}
        title="Delete this sample?"
        description="This cannot be undone."
        confirmLabel="Delete sample"
        busyLabel="Deleting…"
        destructive
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          notify('success', 'Sample deleted');
        }}
      />
    </>
  );
}
