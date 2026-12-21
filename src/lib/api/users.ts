import type { PasswordLink, UserItem, UserPage } from '@/types/admin';
import { api, ApiRequestError } from './client';

export interface UserQuery {
  search: string;
  role: string;
  status: '' | 'active' | 'inactive';
  page: number;
}

export interface UserInput {
  full_name: string;
  email: string;
  role: string;
}

const BASE = '/admin/users';

export function listUsers(query: UserQuery, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(query.page) });
  if (query.search) params.set('search', query.search);
  if (query.role) params.set('role', query.role);
  if (query.status) params.set('is_active', String(query.status === 'active'));
  return api<UserPage>(`${BASE}?${params}`, { signal });
}

export const createUser = (input: UserInput) => api<{ user: UserItem; password_link: PasswordLink }>(BASE, { method: 'POST', body: JSON.stringify(input) });
/** Changes only what is given. */
export const updateUser = (id: number, changes: Partial<UserInput> & { is_active?: boolean }) => api<UserItem>(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
/** A new link replaces the one before. */
export const createPasswordLink = (id: number) => api<PasswordLink>(`${BASE}/${id}/password-link`, { method: 'POST' });
export const endSessions = (id: number) => api<UserItem>(`${BASE}/${id}/end-sessions`, { method: 'POST' });

/** Names of the fields the backend refused, or null when the failure was something else. */
export function refusedFields(error: unknown): string[] | null {
  if (!(error instanceof ApiRequestError) || error.status !== 422) return null;
  const detail = (error.body as { detail?: { loc?: unknown[] }[] } | undefined)?.detail;
  return Array.isArray(detail) ? detail.map((d) => String(d.loc?.at(-1) ?? '')) : null;
}
