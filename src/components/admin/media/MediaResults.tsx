'use client';

import type { ReactNode } from 'react';
import { FolderOpen, SearchX } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { FilterBar } from '@/components/admin/ui/FilterBar';
import { Pager } from '@/components/admin/ui/Pager';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import type { MediaQuery } from '@/lib/api/media';
import { cn } from '@/lib/utils/cn';
import type { MediaItem } from '@/types/admin';
import { MediaGridSkeleton } from './MediaGrid';
import type { MediaListState } from './useMediaList';

const TYPES = [
  { value: '', label: 'All types' },
  { value: 'image', label: 'Images' },
  { value: 'document', label: 'Documents' },
];
const VISIBILITY = [
  { value: '', label: 'Public and private' },
  { value: 'public', label: 'Public' },
  { value: 'private', label: 'Private' },
];
const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Title, A to Z' },
  { value: 'largest', label: 'Largest first' },
];

interface Props {
  list: MediaListState;
  /** Hides the type filter when only one type makes sense. */
  fixedKind?: boolean;
  emptyDescription: string;
  children: (items: MediaItem[]) => ReactNode;
}

/** Search, filters, states and paging around a list of media. Shared by the library and the picker. */
export function MediaResults({ list, fixedKind = false, emptyDescription, children }: Props) {
  const { query, data, error, loading } = list;
  const filters = [
    { id: 'kind', label: 'Type', value: query.kind, options: TYPES },
    { id: 'visibility', label: 'Website access', value: query.visibility, options: VISIBILITY },
    { id: 'sort', label: 'Order', value: query.sort, options: SORTS },
  ].filter((f) => !(fixedKind && f.id === 'kind'));

  return (
    <>
      <FilterBar
        searchLabel="Search by title, file name or alt text"
        search={list.search}
        onSearch={list.onSearch}
        filters={filters}
        onFilter={(id, value) => list.change({ [id]: value } as Partial<MediaQuery>)}
        onClear={list.clear}
      />
      {error && !loading ? (
        <div className="p-4 sm:p-5">
          <AdminError title="The media list did not load" description={error} onRetry={list.reload} />
        </div>
      ) : !data ? (
        <MediaGridSkeleton />
      ) : (
        <div aria-busy={loading} className={cn('transition-opacity', loading && 'opacity-55')}>
          {data.items.length > 0 ? (
            children(data.items)
          ) : list.filtered ? (
            <AdminEmpty
              icon={<SearchX aria-hidden size={32} strokeWidth={1.5} />}
              title="No files match"
              description="Try a different word or filter."
              action={<AdminButton onClick={list.clear}>Clear filters</AdminButton>}
            />
          ) : (
            <AdminEmpty icon={<FolderOpen aria-hidden size={32} strokeWidth={1.5} />} title="No files yet" description={emptyDescription} />
          )}
          <Pager noun={data.total === 1 ? 'file' : 'files'} page={data.page} pageSize={data.page_size} total={data.total} onChange={(page) => list.change({ page })} />
        </div>
      )}
    </>
  );
}
