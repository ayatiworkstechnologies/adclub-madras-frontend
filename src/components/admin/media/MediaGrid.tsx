'use client';

import { Check } from 'lucide-react';
import { LoadingRegion, Skeleton } from '@/components/admin/ui/Skeleton';
import { Tag } from '@/components/admin/ui/Tag';
import { mediaSummary } from '@/lib/admin/media';
import { cn } from '@/lib/utils/cn';
import type { MediaItem } from '@/types/admin';
import { MediaThumb } from './MediaThumb';

const GRID = 'grid grid-cols-1 gap-4 p-4 @3xs:grid-cols-2 @xl:grid-cols-3 @3xl:grid-cols-4 @5xl:grid-cols-5 @7xl:grid-cols-6 sm:p-5';

export const VisibilityTag = ({ item }: { item: MediaItem }) => <Tag tone={item.is_public ? 'positive' : 'muted'}>{item.is_public ? 'Public' : 'Private'}</Tag>;

interface Props {
  items: MediaItem[];
  onPick: (item: MediaItem) => void;
  /** Given when tiles are choices to toggle, rather than items to open. */
  selectedIds?: number[];
}

/** Tiles of media. Needs a container-query parent, which Panel and Dialog are. */
export function MediaGrid({ items, onPick, selectedIds }: Props) {
  return (
    <ul className={GRID}>
      {items.map((item) => {
        const selected = selectedIds?.includes(item.id) ?? false;
        return (
          <li key={item.id} className="min-w-0">
            <button
              type="button"
              aria-pressed={selectedIds ? selected : undefined}
              onClick={() => onPick(item)}
              className={cn('group relative flex size-full cursor-pointer flex-col border-2 text-left transition-colors', selected ? 'border-ink bg-yellow' : 'border-ink/25 bg-white hover:border-ink')}
            >
              <MediaThumb item={item} className="aspect-[4/3] w-full" />
              {selected && (
                <span aria-hidden className="absolute top-2 right-2 grid size-7 place-items-center bg-ink text-yellow">
                  <Check size={18} strokeWidth={3} />
                </span>
              )}
              <span className={cn('flex w-full min-w-0 grow flex-col gap-1 border-t-2 p-3', selected ? 'border-ink' : 'border-ink/25')}>
                <span className="line-clamp-2 leading-snug font-bold [overflow-wrap:anywhere] group-hover:underline">{item.title}</span>
                <span className={cn('text-base leading-snug', selected ? 'text-ink' : 'text-ink/75')}>{mediaSummary(item)}</span>
                <span className="mt-auto pt-1">
                  <VisibilityTag item={item} />
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function MediaGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <LoadingRegion label="Loading media" className={GRID}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="border-2 border-ink/15">
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="space-y-2 p-3">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </LoadingRegion>
  );
}
