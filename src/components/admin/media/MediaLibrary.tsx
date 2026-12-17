'use client';

import { useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { useToast } from '@/components/admin/ui/Toaster';
import { formatBytes, formatDateTime } from '@/lib/admin/format';
import { MEDIA_VIEW_COOKIE, mediaSummary, type MediaView } from '@/lib/admin/media';
import { cn } from '@/lib/utils/cn';
import type { MediaItem } from '@/types/admin';
import { MediaDetails, type MediaAbilities } from './MediaDetails';
import { MediaGrid, VisibilityTag } from './MediaGrid';
import { MediaResults } from './MediaResults';
import { MediaThumb } from './MediaThumb';
import { MediaUploader } from './MediaUploader';
import { useMediaList } from './useMediaList';

const VIEWS = [
  { value: 'grid', label: 'Grid view', icon: LayoutGrid },
  { value: 'list', label: 'List view', icon: List },
] as const;

function ViewToggle({ view, onChange }: { view: MediaView; onChange: (view: MediaView) => void }) {
  return (
    <div role="group" aria-label="View" className="flex border-2 border-ink">
      {VIEWS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-label={label}
          aria-pressed={view === value}
          onClick={() => onChange(value)}
          className={cn('grid size-10 cursor-pointer place-items-center transition-colors', view === value ? 'bg-ink text-yellow' : 'hover:bg-ink/8')}
        >
          <Icon aria-hidden size={18} />
        </button>
      ))}
    </div>
  );
}

export function MediaLibrary({ initialView, ...abilities }: MediaAbilities & { initialView: MediaView }) {
  const notify = useToast();
  const list = useMediaList({ kind: '', pageSize: 24 });
  const [view, setView] = useState(initialView);
  // `visit` gives each opening its own key. The dialog stays mounted after closing, so it can return focus.
  const [details, setDetails] = useState<{ id: number; visit: number; open: boolean } | null>(null);

  const open = (id: number) => setDetails((d) => ({ id, visit: (d?.visit ?? 0) + 1, open: true }));
  const close = () => setDetails((d) => d && { ...d, open: false });

  const changeView = (next: MediaView) => {
    setView(next);
    document.cookie = `${MEDIA_VIEW_COOKIE}=${next}; path=/admin; max-age=31536000; samesite=lax`;
  };

  const columns: Column<MediaItem>[] = [
    {
      id: 'title',
      header: 'File',
      cell: (m) => (
        <button type="button" onClick={() => open(m.id)} className="flex min-w-0 cursor-pointer items-center gap-3 text-left">
          <MediaThumb item={m} className="h-12 w-16 shrink-0 border border-ink/25" />
          <span className="min-w-0 font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink">{m.title}</span>
        </button>
      ),
    },
    { id: 'type', header: 'Type', cell: mediaSummary },
    { id: 'access', header: 'Website access', cell: (m) => <VisibilityTag item={m} /> },
    { id: 'uploaded', header: 'Uploaded', cell: (m) => `${formatDateTime(m.created_at)}${m.uploaded_by ? ` by ${m.uploaded_by}` : ''}` },
    { id: 'size', header: 'Size', align: 'right', cell: (m) => <span className="whitespace-nowrap tabular-nums">{formatBytes(m.size_bytes)}</span> },
  ];

  return (
    <>
      <PageHeader title="Media Library" description="Images and documents for the website. Originals are kept; the website gets an optimised copy." />
      <div className="space-y-6 lg:space-y-8">
        {abilities.canUpload && (
          <Panel title="Upload">
            <MediaUploader canPublish={abilities.canPublish} onUploaded={list.reload} onOpen={open} />
          </Panel>
        )}
        <Panel title="Files" padded={false} actions={<ViewToggle view={view} onChange={changeView} />}>
          <MediaResults list={list} emptyDescription={abilities.canUpload ? 'Upload the first one above.' : 'Files appear here once someone uploads them.'}>
            {(items) => (view === 'grid' ? <MediaGrid items={items} onPick={(m) => open(m.id)} /> : <DataTable caption="Files" columns={columns} rows={items} rowKey={(m) => m.id} empty={null} />)}
          </MediaResults>
        </Panel>
      </div>
      {details && (
        <MediaDetails
          key={details.visit}
          id={details.id}
          open={details.open}
          {...abilities}
          onClose={close}
          onChanged={list.reload}
          onDeleted={(title) => {
            close();
            list.reload();
            notify('success', `“${title}” deleted`);
          }}
        />
      )}
    </>
  );
}
