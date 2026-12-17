import type { PgdaEnquiryInput } from '@/lib/validators/pgda';
import type { EnquiryItem, EnquiryPage, EnquirySource, EnquiryStatus } from '@/types/admin';
import { api } from './client';

/** Sends a PGDA enquiry. `seconds` is how long the form was open, which helps to recognise robots. */
export const postPgdaEnquiry = (input: PgdaEnquiryInput & { seconds: number }) => api<unknown>('/enquiries/pgda', { method: 'POST', body: JSON.stringify(input) });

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
export const deleteEnquiry = (id: number) => api<void>(`${BASE}/${id}`, { method: 'DELETE' });
