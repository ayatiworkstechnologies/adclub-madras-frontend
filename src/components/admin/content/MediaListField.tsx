'use client';

import { useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from 'lucide-react';
import { MediaPicker } from '@/components/admin/media/MediaPicker';
import { MediaThumb } from '@/components/admin/media/MediaThumb';
import { AdminButton } from '@/components/admin/ui/Button';
import { Tag } from '@/components/admin/ui/Tag';
import { cn } from '@/lib/utils/cn';
import type { ContentField } from '@/types/content';
import type { FieldContext, FieldPath } from './ContentFields';

type Spec = Extract<ContentField, { type: 'media_list' }>;

/** Tiles shown before "Show all", so that a long album opens quickly. */
const FIRST = 60;

const tool = 'grid size-9 cursor-pointer place-items-center bg-white/90 hover:bg-yellow disabled:cursor-not-allowed disabled:opacity-35';

/**
 * Files in order, such as an album's photographs: a grid of thumbnails that can be moved,
 * removed and made the cover. "Add" opens the media library, where several files can be
 * chosen or uploaded at once; files already in the list are not added twice.
 */
export function MediaListField({ field, value, path, cover, context }: { field: Spec; value: number[]; path: FieldPath; cover: number | null; context: FieldContext }) {
  const id = useId();
  const box = useRef<HTMLOListElement>(null);
  const [picking, setPicking] = useState(false);
  const [all, setAll] = useState(false);
  const [notice, setNotice] = useState('');
  const { media, abilities, onChange, onPick, errors } = context;
  const error = errors[path.join('.')];
  const coverPath = field.cover_field ? [...path.slice(0, -1), field.cover_field] : null;
  const noun = field.kind === 'image' ? 'photo' : 'file';
  const shown = all ? value : value.slice(0, FIRST);

  const focusTile = (index: number) => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-tile="${index}"] button:enabled`)?.focus());

  const move = (from: number, to: number) => {
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(path, next);
    setNotice(`${noun[0].toUpperCase()}${noun.slice(1)} moved to place ${to + 1} of ${value.length}.`);
    focusTile(to);
  };
  const remove = (index: number) => {
    onChange(path, value.filter((_, i) => i !== index));
    if (coverPath && value[index] === cover) onChange(coverPath, null);
    setNotice(`${noun[0].toUpperCase()}${noun.slice(1)} ${index + 1} removed.`);
    focusTile(Math.min(index, value.length - 2));
  };
  const add = (items: { id: number }[]) => {
    const fresh = items.filter((item) => !value.includes(item.id));
    const room = field.max - value.length;
    const added = fresh.slice(0, room);
    onChange(path, [...value, ...added.map((item) => item.id)]);
    const already = items.length - fresh.length;
    const over = fresh.length - added.length;
    setNotice(
      [`${added.length} added at the end.`, already && `${already} already in the list.`, over && `${over} did not fit: the list holds ${field.max}.`].filter(Boolean).join(' '),
    );
  };

  return (
    <div role="group" aria-labelledby={id} className="min-w-0">
      <p id={id} className="mb-1 font-semibold">
        {field.label}
        {!field.required && <span className="font-normal text-ink/70"> (optional)</span>}
      </p>
      <p className="mb-3 text-base text-ink/70">
        {field.hint} {value.length} of up to {field.max}.
      </p>
      {error && (
        <p role="alert" data-field-error tabIndex={-1} className="mb-3 text-base font-semibold text-danger">
          {error}
        </p>
      )}

      {value.length > 0 && (
        <ol ref={box} className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3">
          {shown.map((mediaId, i) => {
            const item = media[String(mediaId)];
            const isCover = mediaId === cover;
            return (
              <li key={mediaId} data-tile={i} className={cn('border-2 bg-white', isCover ? 'border-green' : 'border-ink/35')}>
                <div className="relative">
                  {item ? (
                    <MediaThumb item={item} className="aspect-[4/3] w-full" />
                  ) : (
                    <span className="grid aspect-[4/3] w-full place-items-center bg-ivory px-2 text-center text-base text-danger">This file has been deleted</span>
                  )}
                  <span className="absolute top-1 left-1 bg-ink px-1.5 text-base font-bold text-ivory">{i + 1}</span>
                  {isCover && <Tag tone="positive" className="absolute top-1 right-1">Cover</Tag>}
                </div>
                <p className="truncate px-2 pt-1 text-base" title={item?.title}>
                  {item?.title ?? `File ${mediaId}`}
                </p>
                <div className="flex items-center justify-between gap-1 p-1">
                  <div className="flex">
                    <button type="button" data-move aria-label={`Move ${noun} ${i + 1} earlier`} disabled={i === 0} onClick={() => move(i, i - 1)} className={tool}>
                      <ArrowLeft aria-hidden size={17} />
                    </button>
                    <button type="button" data-move aria-label={`Move ${noun} ${i + 1} later`} disabled={i === value.length - 1} onClick={() => move(i, i + 1)} className={tool}>
                      <ArrowRight aria-hidden size={17} />
                    </button>
                  </div>
                  <div className="flex">
                    {coverPath && item && (
                      <button
                        type="button"
                        aria-label={isCover ? `${noun} ${i + 1} is the cover` : `Make ${noun} ${i + 1} the cover`}
                        aria-pressed={isCover}
                        onClick={() => {
                          onChange(coverPath, mediaId);
                          setNotice(`${noun[0].toUpperCase()}${noun.slice(1)} ${i + 1} is now the cover.`);
                        }}
                        className={cn(tool, isCover && 'text-green')}
                      >
                        <Star aria-hidden size={17} fill={isCover ? 'currentColor' : 'none'} />
                      </button>
                    )}
                    <button type="button" aria-label={`Remove ${noun} ${i + 1}`} onClick={() => remove(i)} className={tool}>
                      <Trash2 aria-hidden size={17} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <AdminButton disabled={value.length >= field.max} onClick={() => setPicking(true)}>
          <ImagePlus aria-hidden size={18} />
          Add {noun}s
        </AdminButton>
        {value.length > FIRST && (
          <AdminButton variant="quiet" onClick={() => setAll(!all)}>
            {all ? `Show the first ${FIRST}` : `Show all ${value.length}`}
          </AdminButton>
        )}
      </div>
      <p role="status" className="mt-2 text-base">
        {notice}
      </p>

      <MediaPicker
        open={picking}
        multiple
        kind={field.kind}
        canUpload={abilities.canUpload}
        canPublish={abilities.canPublish}
        onClose={() => setPicking(false)}
        onSelect={(items) => {
          items.forEach(onPick);
          add(items);
        }}
      />
    </div>
  );
}
