'use client';

import { useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, FileUp, X } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { CheckboxField } from '@/components/admin/ui/Field';
import { formatBytes } from '@/lib/admin/format';
import { MEDIA_ACCEPT } from '@/lib/admin/media';
import { getMediaLimits } from '@/lib/api/media';
import { cn } from '@/lib/utils/cn';
import type { MediaItem, MediaKind, MediaLimits } from '@/types/admin';
import { useUploadQueue, type UploadEntry } from './useUploadQueue';

interface Props {
  /** Shows the choice to make files public straight away. */
  canPublish: boolean;
  onUploaded: (item: MediaItem) => void;
  /** Opens an item's details: the new file, or the one a duplicate matches. */
  onOpen?: (id: number) => void;
  /** In a picker: a duplicate offers its existing file instead (`onOpen` then chooses it). */
  choosing?: boolean;
  kinds?: MediaKind[];
}

const ALL_KINDS: MediaKind[] = ['image', 'document'];

interface RowProps {
  entry: UploadEntry;
  /** Omitted when trying again could not help. */
  onRetry?: () => void;
  onRemove: () => void;
  onOpen?: (id: number) => void;
  choosing?: boolean;
}

function UploadRow({ entry, onRetry, onRemove, onOpen, choosing }: RowProps) {
  const { file, status, progress, error, existingId, item } = entry;
  const running = status === 'waiting' || status === 'sending' || status === 'checking';
  const openId = item?.id ?? existingId;
  const label = { waiting: 'waiting', sending: `${progress}% sent`, checking: 'checking…', done: 'uploaded', failed: 'not uploaded' }[status];
  const action = 'underline underline-offset-4 -ml-3';

  return (
    <li className="flex items-start gap-3 border-b border-ink/15 py-3 last:border-0">
      {status === 'failed' ? (
        <CircleAlert aria-hidden size={20} className="mt-0.5 shrink-0 text-danger" />
      ) : status === 'done' ? (
        <CircleCheck aria-hidden size={20} className="mt-0.5 shrink-0 text-green" />
      ) : (
        <FileUp aria-hidden size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-ink/60" />
      )}
      <div className="min-w-0 grow">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">{file.name}</span>
          <span className="text-base text-ink/75 tabular-nums">
            {formatBytes(file.size)}, {label}
          </span>
        </p>
        {running && (
          <div role="progressbar" aria-label={`Uploading ${file.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="mt-2 h-2.5 border border-ink bg-white">
            <div className={cn('h-full origin-left bg-green transition-transform duration-200', status === 'checking' && 'animate-[admin-pulse_1.6s_ease-in-out_infinite]')} style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
        )}
        {error && <p className="text-danger">{error}</p>}
        {openId !== undefined && onOpen && !(choosing && item) && (
          <AdminButton size="sm" variant="quiet" className={action} onClick={() => onOpen(openId)}>
            {choosing ? 'Use the existing file' : item ? 'Edit details' : 'Open existing file'}
          </AdminButton>
        )}
        {onRetry && (
          <AdminButton size="sm" variant="quiet" className={action} onClick={onRetry}>
            Try again
          </AdminButton>
        )}
      </div>
      <button type="button" aria-label={`${running ? 'Cancel' : 'Dismiss'} ${file.name}`} onClick={onRemove} className="grid size-9 shrink-0 cursor-pointer place-items-center hover:bg-ink/8">
        <X aria-hidden size={18} />
      </button>
    </li>
  );
}

/** Drop area, file chooser and the progress of each file. */
export function MediaUploader({ canPublish, onUploaded, onOpen, choosing, kinds = ALL_KINDS }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [limits, setLimits] = useState<MediaLimits | null>(null);
  const [over, setOver] = useState(false);
  const [makePublic, setMakePublic] = useState(false);
  const queue = useUploadQueue({ kinds, limits, onUploaded });

  useEffect(() => {
    // Only used for hints and early checks, so the uploader works without it.
    getMediaLimits().then(setLimits, () => {});
  }, []);

  // A file dropped beside the area would otherwise replace the page.
  useEffect(() => {
    const stop = (e: DragEvent) => e.preventDefault();
    window.addEventListener('dragover', stop);
    window.addEventListener('drop', stop);
    return () => {
      window.removeEventListener('dragover', stop);
      window.removeEventListener('drop', stop);
    };
  }, []);

  const add = (files: FileList | null) => {
    if (files?.length) queue.add(Array.from(files), canPublish && makePublic);
  };

  const done = queue.entries.filter((e) => e.status === 'done').length;
  const failed = queue.entries.filter((e) => e.status === 'failed').length;
  const rule = (kind: MediaKind) => {
    const max = limits && (kind === 'image' ? limits.max_image_bytes : limits.max_document_bytes);
    return `${MEDIA_ACCEPT[kind].label}${max ? ` up to ${formatBytes(max)}` : ''}`;
  };

  return (
    <div>
      <div
        data-testid="media-drop"
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
          setOver(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(e.dataTransfer.files);
        }}
        className={cn('flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-2 border-dashed border-ink p-5 transition-colors sm:p-6', over ? 'bg-yellow' : 'bg-ivory')}
      >
        <div className="min-w-0">
          <p className="text-lg leading-snug font-bold">{over ? 'Drop to upload' : 'Drop files here, or choose them'}</p>
          <p className={cn('text-base', over ? 'text-ink' : 'text-ink/75')}>{kinds.map(rule).join(', ')}</p>
        </div>
        <AdminButton variant="primary" onClick={() => input.current?.click()}>
          <FileUp aria-hidden size={18} />
          Choose files
        </AdminButton>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          accept={kinds.flatMap((k) => MEDIA_ACCEPT[k].mimes).join(',')}
          onChange={(e) => {
            add(e.target.files);
            e.target.value = ''; // so the same file can be chosen again
          }}
        />
      </div>

      {canPublish ? (
        <CheckboxField className="mt-2" label="Make these files public once uploaded" checked={makePublic} onChange={(e) => setMakePublic(e.target.checked)} />
      ) : (
        <p className="mt-3 text-base text-ink/75">New files stay private until a publisher makes them public.</p>
      )}

      <p role="status" className={cn('font-semibold', queue.entries.length > 0 && 'mt-3')}>
        {queue.entries.length > 0 && (queue.active ? 'Uploading…' : `${done} uploaded, ${failed} not uploaded`)}
      </p>
      {queue.entries.length > 0 && (
        <div className="mt-2 border-t-2 border-ink">
          <ul aria-label="Uploads" className="max-h-96 overflow-y-auto">
            {/* Failures first, so they are never scrolled out of sight. */}
            {[...queue.entries].sort((a, b) => Number(b.status === 'failed') - Number(a.status === 'failed')).map((e) => (
              <UploadRow key={e.id} entry={e} onRetry={queue.canRetry(e) ? () => queue.retry(e) : undefined} onRemove={() => queue.remove(e.id)} onOpen={onOpen} choosing={choosing} />
            ))}
          </ul>
          {done > 0 && (
            <AdminButton size="sm" className="mt-2" onClick={queue.clearDone}>
              Clear uploaded
            </AdminButton>
          )}
        </div>
      )}
    </div>
  );
}
