import type { MediaItem } from '@/types/admin';
import type { CollectionDetail, ContentData, PageSummary, RevisionDetail, RevisionPage, SectionDetail, SiteRefreshed } from '@/types/content';
import { api, ApiRequestError } from './client';

const page = (slug: string) => `/admin/content/pages/${slug}`;
const section = (slug: string, key: string) => `${page(slug)}/sections/${key}`;
const collection = (slug: string, name: string) => `${page(slug)}/collections/${name}`;
const send = (method: string, body: object) => ({ method, body: JSON.stringify(body) });

export const getPage = (slug: string) => api<PageSummary>(page(slug));
export const getSection = (slug: string, key: string) => api<SectionDetail>(section(slug, key));
export const saveDraft = (slug: string, key: string, version: number, data: ContentData) => api<SectionDetail>(section(slug, key), send('PUT', { version, data }));
export const publishSection = (slug: string, key: string, version: number, makePublic: number[] = []) =>
  api<SectionDetail>(`${section(slug, key)}/publish`, send('POST', { version, make_public: makePublic }));
export const unpublishSection = (slug: string, key: string, version: number) => api<SectionDetail>(`${section(slug, key)}/unpublish`, send('POST', { version }));
/** Publishes all of these sections, or none. Maps each section's key to the version seen. */
export const publishPage = (slug: string, versions: Record<string, number>, makePublic: number[] = []) =>
  api<PageSummary>(`${page(slug)}/publish`, send('POST', { versions, make_public: makePublic }));
export const getCollection = (slug: string, name: string) => api<CollectionDetail>(collection(slug, name));
/** Adds a record as a draft. */
export const createRecord = (slug: string, name: string, data: ContentData) => api<SectionDetail>(`${collection(slug, name)}/records`, send('POST', { data }));
/** Only for records that are not on the website. */
export const deleteRecord = (slug: string, key: string, version: number) => api<void>(`${section(slug, key)}?version=${version}`, { method: 'DELETE' });
/** Saves the order as a draft. `seen` is the order the person was looking at. */
export const reorderRecords = (slug: string, name: string, seen: string[], order: string[]) =>
  api<CollectionDetail>(`${collection(slug, name)}/order`, send('PUT', { seen, order }));
export const publishOrder = (slug: string, name: string, seen: string[]) => api<CollectionDetail>(`${collection(slug, name)}/order/publish`, send('POST', { seen }));
/** Asks the website again to show what is published. */
export const refreshSite = (slug: string) => api<{ site_refreshed: SiteRefreshed }>(`${page(slug)}/refresh`, send('POST', {}));

export const listRevisions = (slug: string, key: string, number: number, signal?: AbortSignal) => api<RevisionPage>(`${section(slug, key)}/revisions?page=${number}`, { signal });
export const getRevision = (slug: string, key: string, revision: number, signal?: AbortSignal) => api<RevisionDetail>(`${section(slug, key)}/revisions/${revision}`, { signal });
export const restoreRevision = (slug: string, key: string, revision: number, version: number) =>
  api<SectionDetail>(`${section(slug, key)}/revisions/${revision}/restore`, send('POST', { version }));

export interface ContentConflict {
  detail: string;
  section: string;
  updated_by: string | null;
  updated_at: string | null;
}

/** Someone else changed the content first. */
export const asConflict = (error: unknown) => (error instanceof ApiRequestError && error.status === 409 ? (error.body as ContentConflict) : null);

/** Private files that publishing would make public. Publish again with their ids once the person agrees. */
export const asPrivateMedia = (error: unknown) =>
  error instanceof ApiRequestError && error.status === 428 ? (error.body as { private_media: MediaItem[] }).private_media : null;

export interface ContentProblem {
  path: (string | number)[];
  message: string;
}

/** Fields the backend refused, or null when the failure was something else. */
export function asProblems(error: unknown): ContentProblem[] | null {
  if (!(error instanceof ApiRequestError) || error.status !== 422) return null;
  const problems = (error.body as { errors?: ContentProblem[] } | null)?.errors;
  return Array.isArray(problems) ? problems : null;
}
