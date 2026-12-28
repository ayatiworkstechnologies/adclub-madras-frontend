import { API_BASE_PATH } from '@/lib/config/api';
import type { CampaignReport, LeadDetail, LeadFilterChoices, LeadPage, LeadStatus, StaffMember } from '@/types/admin';
import { api } from './client';

const BASE = '/admin/pgda';

/** The filter value for leads with no source, no campaign or nobody assigned. */
export const NONE = '__none__';
export const DIRECT = 'Direct / Unattributed';
export const NO_CAMPAIGN = 'No campaign';

export interface LeadQuery {
  search: string;
  lead_status: LeadStatus | '';
  source: string;
  campaign: string;
  /** A user id, or NONE for leads nobody has. */
  assigned: string;
  /** India dates, `YYYY-MM-DD`, both ends included. */
  date_from: string;
  date_to: string;
  page: number;
}

export interface ReportQuery {
  date_from: string;
  date_to: string;
  source: string;
  campaign: string;
}

/** Only the values that are set, so the address stays short. */
function params(values: Record<string, string | number>) {
  const out = new URLSearchParams();
  for (const [name, value] of Object.entries(values)) if (value !== '') out.set(name, String(value));
  return out;
}

export const listLeads = (query: LeadQuery, signal?: AbortSignal) => api<LeadPage>(`${BASE}/leads?${params({ ...query })}`, { signal });
export const getLead = (id: number, signal?: AbortSignal) => api<LeadDetail>(`${BASE}/leads/${id}`, { signal });

/** Changes only what is given. `null` clears the assignee or the follow-up date. */
export const updateLead = (id: number, changes: { lead_status?: LeadStatus; assigned_to?: number | null; follow_up_on?: string | null }) =>
  api<LeadDetail>(`${BASE}/leads/${id}`, { method: 'PATCH', body: JSON.stringify(changes) });
export const addLeadNote = (id: number, body: string) => api<LeadDetail>(`${BASE}/leads/${id}/notes`, { method: 'POST', body: JSON.stringify({ body }) });

export const listStaff = (signal?: AbortSignal) => api<StaffMember[]>(`${BASE}/staff`, { signal });
export const leadFilterChoices = (signal?: AbortSignal) => api<LeadFilterChoices>(`${BASE}/filters`, { signal });
export const campaignReport = (query: ReportQuery, signal?: AbortSignal) => api<CampaignReport>(`${BASE}/reports?${params({ ...query })}`, { signal });

/** Download addresses. Same origin, so the browser sends the session cookie with them. */
export const leadsExportHref = (query: LeadQuery, format: 'csv' | 'xlsx') => {
  const filters = params({ ...query, format });
  filters.delete('page');
  return `${API_BASE_PATH}${BASE}/leads/export?${filters}`;
};
export const reportExportHref = (query: ReportQuery, format: 'csv' | 'xlsx') => `${API_BASE_PATH}${BASE}/reports/export?${params({ ...query, format })}`;
