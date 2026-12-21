import type { AuditPage } from '@/types/admin';
import { api } from './client';

export interface AuditQuery {
  search: string;
  administrator: string;
  module: string;
  action: string;
  /** Number of days back, today included. Empty: any time. */
  days: string;
  page: number;
}

export function listActivity(query: AuditQuery, signal?: AbortSignal) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) if (value) params.set(name, String(value));
  return api<AuditPage>(`/admin/audit-logs?${params}`, { signal });
}
