import { Tag, type TagTone } from '@/components/admin/ui/Tag';
import { DIRECT, NO_CAMPAIGN } from '@/lib/api/pgda';
import type { LeadCampaign, LeadStatus } from '@/types/admin';

const STATUSES: Record<LeadStatus, { label: string; tone: TagTone }> = {
  new: { label: 'New', tone: 'attention' },
  contacted: { label: 'Contacted', tone: 'neutral' },
  follow_up: { label: 'Follow-up', tone: 'neutral' },
  applied: { label: 'Applied', tone: 'neutral' },
  enrolled: { label: 'Enrolled', tone: 'positive' },
  not_interested: { label: 'Not interested', tone: 'muted' },
};

export const LEAD_STATUS_OPTIONS = (Object.keys(STATUSES) as LeadStatus[]).map((value) => ({ value, label: STATUSES[value].label }));

export function LeadTag({ status }: { status: LeadStatus }) {
  return <Tag tone={STATUSES[status].tone}>{STATUSES[status].label}</Tag>;
}

/** Leads that are still open: a follow-up date on them matters. */
export const isOpen = (status: LeadStatus) => status !== 'enrolled' && status !== 'not_interested';

export const sourceLabel = (source: string) => source || DIRECT;
export const campaignLabel = (campaign: string) => campaign || NO_CAMPAIGN;
export const isDirect = (c: LeadCampaign) => !(c.source || c.medium || c.campaign || c.content || c.term);

/** Today in Chennai, `YYYY-MM-DD`, the form the date fields and the API use. */
export const todayInIndia = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

const day = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** `2026-12-23` → "23 Dec 2026". The value is a calendar day, so no time zone moves it. */
export const formatDay = (value: string) => day.format(new Date(`${value}T00:00:00Z`));
