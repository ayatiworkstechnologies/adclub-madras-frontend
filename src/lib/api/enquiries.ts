import type { PgdaEnquiryInput } from '@/lib/validators/pgda';
import type { EnquiryItem, EnquiryPage, EnquirySource, EnquiryStatus } from '@/types/admin';
import type { Campaign } from '@/lib/utils/campaign';
import { api } from './client';

/**
 * Sends a PGDA enquiry. `seconds` is how long the form was open, which helps to recognise robots.
 * The UTM fields credit it to the campaign link the visitor followed; left out for a direct visit.
 */
export const postPgdaEnquiry = (input: PgdaEnquiryInput & { seconds: number } & Partial<Campaign>) => api<unknown>('/enquiries/pgda', { method: 'POST', body: JSON.stringify(input) });

export interface EnquiryQuery {
  search: string;
  status: EnquiryStatus | '';
  source: EnquirySource | '';
  page: number;
}

const BASE = '/admin/enquiries';

export function listEnquiries(query: EnquiryQuery, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(query.page) });
  if (query.search) params.set('search', query.search);
  if (query.status) params.set('status', query.status);
  if (query.source) params.set('source', query.source);
  return api<EnquiryPage>(`${BASE}?${params}`, { signal });
}

/** Changes only what is given. */
export const updateEnquiry = (id: number, changes: { status?: EnquiryStatus; note?: string }) =>
  api<EnquiryItem>(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
/** Makes a careers listing from a submitted job, as a draft. `check` names the fields to look at. */
export const createJobDraft = (id: number) => api<{ key: string; check: string[] }>(`${BASE}/${id}/job`, { method: 'POST' });
/** Turns a submitted job down, and deletes the draft made from it. */
export const rejectJob = (id: number) => api<EnquiryItem>(`${BASE}/${id}/job/reject`, { method: 'POST' });
export const deleteEnquiry = (id: number) => api<void>(`${BASE}/${id}`, { method: 'DELETE' });
