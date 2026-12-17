'use client';

import { useEffect, useRef, useState } from 'react';
import { formatBytes } from '@/lib/admin/format';
import { kindOfFile, MEDIA_ACCEPT } from '@/lib/admin/media';
import { UploadError, uploadMedia } from '@/lib/api/media';
import type { MediaItem, MediaKind, MediaLimits } from '@/types/admin';

const PARALLEL_UPLOADS = 2;

export interface UploadEntry {
  id: number;
  file: File;
  isPublic: boolean;
  status: 'waiting' | 'sending' | 'checking' | 'done' | 'failed';
  /** 0 to 100 */
  progress: number;
  error?: string;
  existingId?: number;
  item?: MediaItem;
}

interface Options {
  kinds: MediaKind[];
  limits: MediaLimits | null;
  onUploaded: (item: MediaItem) => void;
}

/** The quick checks, to save a pointless upload. The server repeats them on the content. */
function refusal(file: File, kinds: MediaKind[], limits: MediaLimits | null): string | null {
  const kind = kindOfFile(file);
  if (!kind || !kinds.includes(kind)) return `Only ${kinds.map((k) => MEDIA_ACCEPT[k].label).join(' or ')} files are accepted here.`;
  if (file.size === 0) return 'The file is empty.';
  const max = limits && (kind === 'image' ? limits.max_image_bytes : limits.max_document_bytes);
  return max && file.size > max ? `The file is larger than ${formatBytes(max)}.` : null;
}

/** Sends files a few at a time, one request each, so every file has its own progress, error and retry. */
export function useUploadQueue({ kinds, limits, onUploaded }: Options) {
  const [entries, setEntries] = useState<UploadEntry[]>([]);
  const nextId = useRef(0);
  const controllers = useRef(new Map<number, AbortController>());
  const slots = useRef({ used: 0, waiting: [] as (() => void)[] });

  const patch = (id: number, changes: Partial<UploadEntry>) => setEntries((list) => list.map((e) => (e.id === id ? { ...e, ...changes } : e)));

  const send = async ({ id, file, isPublic }: UploadEntry) => {
    const controller = new AbortController();
    controllers.current.set(id, controller);
    const pool = slots.current;
    if (pool.used < PARALLEL_UPLOADS) pool.used += 1;
    else await new Promise<void>((resolve) => pool.waiting.push(resolve));
    try {
      if (controller.signal.aborted) return;
      patch(id, { status: 'sending' });
      const item = await uploadMedia(file, {
        isPublic,
        signal: controller.signal,
        onProgress: (sent) => patch(id, { progress: Math.round(sent * 100), status: sent < 1 ? 'sending' : 'checking' }),
      });
      patch(id, { status: 'done', progress: 100, item });
      onUploaded(item);
    } catch (e) {
      const known = e instanceof UploadError ? e : undefined;
      patch(id, { status: 'failed', error: known?.message ?? 'The upload failed.', existingId: known?.existingId });
    } finally {
      controllers.current.delete(id);
      const next = pool.waiting.shift();
      if (next) next();
      else pool.used -= 1;
    }
  };

  const add = (files: File[], isPublic: boolean) => {
    const added = files.map((file): UploadEntry => {
      const error = refusal(file, kinds, limits);
      return { id: nextId.current++, file, isPublic, progress: 0, status: error ? 'failed' : 'waiting', error: error ?? undefined };
    });
    setEntries((list) => [...added, ...list]);
    added.filter((e) => e.status === 'waiting').forEach((e) => void send(e));
  };

  const retry = (entry: UploadEntry) => {
    const error = refusal(entry.file, kinds, limits);
    if (error) return;
    patch(entry.id, { status: 'waiting', progress: 0, error: undefined, existingId: undefined });
    void send(entry);
  };

  /** Cancels the upload if it is still going. */
  const remove = (id: number) => {
    controllers.current.get(id)?.abort();
    setEntries((list) => list.filter((e) => e.id !== id));
  };

  const active = entries.some((e) => e.status === 'waiting' || e.status === 'sending' || e.status === 'checking');

  useEffect(() => {
    if (!active) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);

  // Leaving the page cancels what is left.
  useEffect(() => {
    const running = controllers.current;
    return () => running.forEach((c) => c.abort());
  }, []);

  return {
    entries,
    active,
    add,
    retry,
    /** False when sending the same file again could not help. */
    canRetry: (e: UploadEntry) => e.status === 'failed' && e.existingId === undefined && refusal(e.file, kinds, limits) === null,
    remove,
    /** Keeps failures, which still need attention. */
    clearDone: () => setEntries((list) => list.filter((e) => e.status !== 'done')),
  };
}
