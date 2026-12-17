'use client';

import { useId, useState } from 'react';
import { FileUp } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { Dialog } from '@/components/admin/ui/Dialog';
import { mediaSummary } from '@/lib/admin/media';
import { getMedia } from '@/lib/api/media';
import { cn } from '@/lib/utils/cn';
import type { MediaItem, MediaKind } from '@/types/admin';
import type { MediaAbilities } from './MediaDetails';
import { MediaGrid, VisibilityTag } from './MediaGrid';
import { MediaResults } from './MediaResults';
import { MediaThumb } from './MediaThumb';
import { MediaUploader } from './MediaUploader';
import { useMediaList } from './useMediaList';

/** From `mediaAbilities(user.permissions)`. */
type Abilities = Pick<MediaAbilities, 'canUpload' | 'canPublish'>;

interface BodyProps extends Abilities {
  kind?: MediaKind;
  selected: MediaItem[];
  onToggle: (item: MediaItem) => void;
  onUploaded: (item: MediaItem) => void;
}

function PickerBody({ kind, canUpload, canPublish, selected, onToggle, onUploaded }: BodyProps) {
  const list = useMediaList({ kind: kind ?? '', pageSize: 12 });
  const [uploading, setUploading] = useState(false);
  return (
    <>
      {canUpload && (
        <div className="border-b-2 border-ink p-4 sm:px-5">
          {uploading ? (
            <MediaUploader
              kinds={kind && [kind]}
              canPublish={canPublish}
              onUploaded={(item) => {
                onUploaded(item);
                list.reload();
              }}
              choosing
              onOpen={(id) => getMedia(id).then(onUploaded, () => {})}
            />
          ) : (
            <AdminButton size="sm" onClick={() => setUploading(true)}>
              <FileUp aria-hidden size={17} />
              Upload new
            </AdminButton>
          )}
        </div>
      )}
      <MediaResults list={list} fixedKind={!!kind} emptyDescription={canUpload ? 'Upload one to use it here.' : 'Files appear here once someone uploads them.'}>
        {(items) => <MediaGrid items={items} selectedIds={selected.map((s) => s.id)} onPick={onToggle} />}
      </MediaResults>
    </>
  );
}

interface PickerProps extends Abilities {
  open: boolean;
  onClose: () => void;
  /** Called with the choice, in the order it was made. `onClose` follows. */
  onSelect: (items: MediaItem[]) => void;
  /** Limits the choice to one type. */
  kind?: MediaKind;
  multiple?: boolean;
}

/** Chooses from the media library, or uploads into it. For a single form value use `MediaField`. */
export function MediaPicker({ open, onClose, onSelect, kind, multiple = false, ...abilities }: PickerProps) {
  const [selected, setSelected] = useState<MediaItem[]>([]);
  const noun = kind ?? 'file';

  const add = (item: MediaItem) => setSelected((list) => (!multiple ? [item] : list.some((s) => s.id === item.id) ? list : [...list, item]));
  const toggle = (item: MediaItem) => {
    if (selected.some((s) => s.id === item.id)) setSelected(selected.filter((s) => s.id !== item.id));
    else add(item);
  };
  const close = () => {
    setSelected([]);
    onClose();
  };

  return (
    <Dialog
      open={open}
      size="lg"
      padded={false}
      title={multiple ? `Choose ${noun}s` : `Choose ${noun === 'image' ? 'an' : 'a'} ${noun}`}
      onClose={close}
      footer={
        <>
          <p role="status" className="mr-auto min-w-0 [overflow-wrap:anywhere]">
            {selected.length === 0 ? 'Nothing chosen' : selected.length === 1 ? selected[0].title : `${selected.length} chosen`}
          </p>
          <AdminButton onClick={close}>Cancel</AdminButton>
          <AdminButton
            variant="primary"
            disabled={selected.length === 0}
            onClick={() => {
              onSelect(selected);
              close();
            }}
          >
            {selected.length > 1 ? `Use ${selected.length} ${noun}s` : `Use ${noun}`}
          </AdminButton>
        </>
      }
    >
      {open && <PickerBody kind={kind} {...abilities} selected={selected} onToggle={toggle} onUploaded={add} />}
    </Dialog>
  );
}

interface FieldProps extends Abilities {
  label: string;
  /** The form stores `value.id`. */
  value: MediaItem | null;
  onChange: (item: MediaItem | null) => void;
  kind?: MediaKind;
  /** Pass false to mark the field optional. */
  required?: boolean;
  hint?: string;
  error?: string;
}

/** Form field holding one item from the media library. */
export function MediaField({ label, value, onChange, kind = 'image', required, hint, error, ...abilities }: FieldProps) {
  const id = useId();
  const [picking, setPicking] = useState(false);
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  return (
    <div role="group" aria-labelledby={id} aria-describedby={describedBy} className="min-w-0">
      <p id={id} className="mb-1 font-semibold">
        {label}
        {required === false && <span className="font-normal text-ink/70"> (optional)</span>}
      </p>
      <div className={cn('flex flex-wrap items-center gap-4 border-2 bg-white p-3', error ? 'border-danger' : 'border-ink')}>
        {value && (
          <>
            <MediaThumb key={value.id} item={value} className="h-20 w-28 shrink-0 border border-ink/25" />
            <div className="min-w-0 grow basis-40">
              <p className="leading-snug font-bold [overflow-wrap:anywhere]">{value.title}</p>
              <p className="mb-1 text-base text-ink/75">{mediaSummary(value)}</p>
              <VisibilityTag item={value} />
            </div>
          </>
        )}
        <div className="flex flex-wrap gap-2">
          <AdminButton size="sm" onClick={() => setPicking(true)}>
            {value ? 'Change' : `Choose ${kind}`}
          </AdminButton>
          {value && (
            <AdminButton
              size="sm"
              variant="quiet"
              onClick={(e) => {
                // This button goes away, so focus moves to the one beside it.
                (e.currentTarget.previousElementSibling as HTMLElement | null)?.focus();
                onChange(null);
              }}
            >
              Remove
            </AdminButton>
          )}
        </div>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-base text-ink/70">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" data-field-error tabIndex={-1} className="mt-1 text-base font-semibold text-danger">
          {error}
        </p>
      )}
      <MediaPicker open={picking} kind={kind} {...abilities} onClose={() => setPicking(false)} onSelect={([item]) => onChange(item)} />
    </div>
  );
}
