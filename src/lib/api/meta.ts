import { API_BASE_PATH } from '@/lib/config/api';
import type { MetaCampaignDetail, MetaConnection, MetaCredentials, MetaCredentialsInput, MetaIntegration, MetaReport } from '@/types/admin';
import { api } from './client';

const BASE = '/admin/meta';

export interface MetaQuery {
  /** Days in the ad account's time zone, `YYYY-MM-DD`, both ends included. Empty: the last 30 days. */
  date_from: string;
  date_to: string;
  /** A Meta campaign ID, or empty for all. */
  campaign: string;
}

function params(values: Record<string, string>) {
  const out = new URLSearchParams();
  for (const [name, value] of Object.entries(values)) if (value !== '') out.set(name, value);
  return out;
}

export const metaStatus = (signal?: AbortSignal) => api<MetaConnection>(`${BASE}/status`, { signal });
export const metaReport = (query: MetaQuery, signal?: AbortSignal) => api<MetaReport>(`${BASE}/report?${params({ ...query })}`, { signal });
export const metaCampaign = (id: string, query: Pick<MetaQuery, 'date_from' | 'date_to'>, signal?: AbortSignal) =>
  api<MetaCampaignDetail>(`${BASE}/campaigns/${encodeURIComponent(id)}?${params({ ...query })}`, { signal });
export const metaIntegration = (signal?: AbortSignal) => api<MetaIntegration>(`${BASE}/settings`, { signal });
export const syncMetaNow = () => api<{ run_id: number }>(`${BASE}/sync`, { method: 'POST' });
export const linkMetaCampaign = (utm_campaign: string, campaign_id: string) =>
  api<MetaIntegration>(`${BASE}/links`, { method: 'POST', body: JSON.stringify({ utm_campaign, campaign_id }) });
export const unlinkMetaCampaign = (id: number) => api<MetaIntegration>(`${BASE}/links/${id}`, { method: 'DELETE' });
/** The saved Meta details: never the token or the app secret, only the token's last 4 characters. */
export const metaCredentials = (signal?: AbortSignal) => api<MetaCredentials>(`${BASE}/credentials`, { signal });
/** Checked with Meta first; nothing is saved if Meta refuses them. An empty token or secret keeps the saved one. */
export const saveMetaCredentials = (details: MetaCredentialsInput) => api<MetaCredentials>(`${BASE}/credentials`, { method: 'PUT', body: JSON.stringify(details) });
export const removeMetaCredentials = () => api<MetaCredentials>(`${BASE}/credentials`, { method: 'DELETE' });

/** Download address. Same origin, so the browser sends the session cookie with it. */
export const metaExportHref = (query: MetaQuery, format: 'csv' | 'xlsx') => `${API_BASE_PATH}${BASE}/report/export?${params({ ...query, format })}`;
