import { API_BASE_PATH } from '@/lib/config/api';
import type { MediaDetail, MediaItem, MediaKind, MediaLimits, MediaPage } from '@/types/admin';
import { adminErrorMessage } from './adminError';
import { api, ApiRequestError } from './client';

const BASE = '/admin/media';

export interface MediaQuery {
  search: string;
  kind: MediaKind | '';
  visibility: 'public' | 'private' | '';
  sort: 'newest' | 'oldest' | 'name' | 'largest';
  page: number;
  pageSize: number;
}

export function listMedia(query: MediaQuery, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(query.page), page_size: String(query.pageSize), sort: query.sort });
  if (query.search) params.set('search', query.search);
  if (query.kind) params.set('kind', query.kind);
  if (query.visibility) params.set('is_public', String(query.visibility === 'public'));
  return api<MediaPage>(`${BASE}?${params}`, { signal });
}

export const getMediaLimits = () => api<MediaLimits>(`${BASE}/limits`);
export const getMedia = (id: number, signal?: AbortSignal) => api<MediaDetail>(`${BASE}/${id}`, { signal });
export const updateMedia = (id: number, changes: { title?: string; alt?: string }) => api<MediaDetail>(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
export const setMediaVisibility = (id: number, isPublic: boolean) => api<MediaDetail>(`${BASE}/${id}/visibility`, { method: 'PUT', body: JSON.stringify({ is_public: isPublic }) });
export const deleteMedia = (id: number) => api<void>(`${BASE}/${id}`, { method: 'DELETE' });

export class UploadError extends Error {
  /** The item that already holds this file, when the upload was a duplicate. */
  existingId?: number;
  constructor(message: string, existingId?: number | null) {
    super(message);
    this.existingId = existingId ?? undefined;
  }
}

interface UploadOptions {
  isPublic: boolean;
  /** Share of the file sent, 0 to 1. The server still checks the file after 1. */
  onProgress: (sent: number) => void;
  signal: AbortSignal;
}

/** Sends one file. XMLHttpRequest, because `fetch` does not report upload progress. */
export function uploadMedia(file: File, { isPublic, onProgress, signal }: UploadOptions): Promise<MediaItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const fail = (message: string, existingId?: number | null) => reject(new UploadError(message, existingId));

    xhr.open('POST', `${API_BASE_PATH}${BASE}`);
    xhr.responseType = 'json';
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onerror = () => fail('The upload did not reach the server. Check your connection and try again.');
    xhr.onabort = () => fail('Upload cancelled.');
    xhr.onload = () => {
      const body = xhr.response as { uploaded?: MediaItem[]; rejected?: { reason: string; existing_id: number | null }[] } | null;
      const item = body?.uploaded?.[0];
      const rejected = body?.rejected?.[0];
      if (item) resolve(item);
      else if (rejected) fail(rejected.reason, rejected.existing_id);
      else if (xhr.status === 413) fail('The file is too large.');
      else fail(adminErrorMessage(new ApiRequestError(xhr.status, 'The upload failed.'), 'The server could not save this file. Try again.'));
    };
    signal.addEventListener('abort', () => xhr.abort());

    const form = new FormData();
    form.append('is_public', String(isPublic));
    form.append('files', file);
    xhr.send(form);
  });
}
