import type { TagTone } from '@/components/admin/ui/Tag';
import type { MetaQuery } from '@/lib/api/meta';

/** A figure Meta did not report, or a rate with nothing to divide by. Never 0. */
export const DASH = '—';

export const count = (v: number | null) => (v === null ? DASH : v.toLocaleString('en-IN'));

/** Money in the ad account's currency. Without one (not synced yet), a plain number. */
export function money(v: number | null, currency: string, compact = false) {
  if (v === null) return DASH;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      ...(compact ? { notation: 'compact', maximumFractionDigits: 1 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    }).format(v);
  } catch {
    return v.toLocaleString('en-IN', compact ? { notation: 'compact', maximumFractionDigits: 1 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}

export const pct = (v: number | null) => (v === null ? DASH : `${(v * 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}%`);

const words = (code: string) => (code ? code.charAt(0) + code.slice(1).toLowerCase().replaceAll('_', ' ') : DASH);

const OBJECTIVES: Record<string, string> = {
  OUTCOME_LEADS: 'Leads',
  OUTCOME_AWARENESS: 'Awareness',
  OUTCOME_TRAFFIC: 'Traffic',
  OUTCOME_ENGAGEMENT: 'Engagement',
  OUTCOME_SALES: 'Sales',
  OUTCOME_APP_PROMOTION: 'App promotion',
};
export const objectiveLabel = (code: string) => OBJECTIVES[code] ?? words(code);

/** Meta's delivery status, as Ads Manager names it. */
export function deliveryOf(status: string, effective: string): { label: string; tone: TagTone } {
  const code = effective || status;
  if (code === 'ACTIVE') return { label: 'Active', tone: 'positive' };
  if (['WITH_ISSUES', 'DISAPPROVED', 'ADSET_DISAPPROVED'].includes(code)) return { label: words(code), tone: 'danger' };
  if (['PENDING_REVIEW', 'IN_PROCESS', 'PENDING_BILLING_INFO', 'PREAPPROVED'].includes(code)) return { label: words(code), tone: 'attention' };
  if (code === 'CAMPAIGN_PAUSED') return { label: 'Campaign paused', tone: 'muted' };
  if (code === 'ADSET_PAUSED') return { label: 'Ad set paused', tone: 'muted' };
  return { label: words(code), tone: 'muted' };
}

const asDay = (d: Date) => d.toISOString().slice(0, 10);
/** Today in the ad account's time zone, `YYYY-MM-DD`. */
export const todayIn = (timezone: string) => {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: timezone || 'Asia/Kolkata' }).format(new Date());
  } catch {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  }
};
const shift = (day: string, days: number) => asDay(new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000));

export type Preset = '7' | '30' | '90' | 'month' | 'last_month' | 'year' | 'custom';

export const PRESETS: { value: Preset; label: string }[] = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: 'month', label: 'This month' },
  { value: 'last_month', label: 'Last month' },
  { value: 'year', label: 'This year' },
  { value: 'custom', label: 'Chosen dates' },
];

export function periodOf(preset: Preset, timezone: string): Pick<MetaQuery, 'date_from' | 'date_to'> {
  const today = todayIn(timezone);
  switch (preset) {
    case '7':
    case '30':
    case '90':
      return { date_from: shift(today, 1 - Number(preset)), date_to: today };
    case 'month':
      return { date_from: `${today.slice(0, 8)}01`, date_to: today };
    case 'last_month': {
      const end = shift(`${today.slice(0, 8)}01`, -1);
      return { date_from: `${end.slice(0, 8)}01`, date_to: end };
    }
    case 'year':
      return { date_from: `${today.slice(0, 4)}-01-01`, date_to: today };
    default:
      return { date_from: '', date_to: '' };
  }
}
