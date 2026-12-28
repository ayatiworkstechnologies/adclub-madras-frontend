/**
 * Campaign attribution for PGDA enquiries. The UTM parameters (and Meta's campaign, ad set and ad IDs)
 * of the last campaign link a visitor followed are kept in this browser until they send the PGDA
 * form, or for 30 days.
 * Nothing personal is stored: only the link's parameters.
 */

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
/** The Meta campaign, ad set and ad, filled in by Meta in an ad's link ({{campaign.id}} and so on).
 *  Only IDs (digits) are kept; anything else is dropped. Never a click ID such as fbclid. */
export const META_KEYS = ['meta_campaign_id', 'meta_adset_id', 'meta_ad_id'] as const;
const KEYS = [...UTM_KEYS, ...META_KEYS];
export type Campaign = Record<(typeof KEYS)[number], string>;

const KEY = 'adclub:campaign';
const KEEP_FOR = 30 * 24 * 60 * 60 * 1000;
/** The server keeps 100 characters of each. */
const MAX = 100;
const META_ID = /^\d{1,25}$/;

const clean = (key: (typeof KEYS)[number], value: string) => {
  const v = value.trim().slice(0, MAX);
  return (META_KEYS as readonly string[]).includes(key) && !META_ID.test(v) ? '' : v;
};

/** The UTM parameters in a query string, or null when there are none. */
export function campaignFrom(search: string): Campaign | null {
  const query = new URLSearchParams(search);
  const found = Object.fromEntries(KEYS.map((k) => [k, clean(k, query.get(k) ?? '')])) as Campaign;
  return KEYS.some((k) => found[k]) ? found : null;
}

/** Keeps the parameters of the latest campaign link. Storage may be blocked: then nothing is kept. */
export function rememberCampaign(search: string) {
  const found = campaignFrom(search);
  if (!found) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...found, at: Date.now() }));
  } catch {}
}

/** The remembered campaign, or null for a direct visit. */
export function storedCampaign(): Campaign | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Partial<Campaign> & { at?: number };
    if (typeof saved.at !== 'number' || Date.now() - saved.at > KEEP_FOR) {
      localStorage.removeItem(KEY);
      return null;
    }
    const campaign = Object.fromEntries(KEYS.map((k) => [k, typeof saved[k] === 'string' ? clean(k, saved[k]) : ''])) as Campaign;
    return KEYS.some((k) => campaign[k]) ? campaign : null;
  } catch {
    return null;
  }
}

/** After the enquiry is sent, the next one starts unattributed. */
export function forgetCampaign() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
