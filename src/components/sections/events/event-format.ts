import type { ClubEvent, EventFee } from '@/types/events';

/** `2026-09-01` → `01/09/2026` (the design's day-first date). */
export const formatDate = (iso: string) => iso.split('-').reverse().join('/');

/** "6:00 PM – 7:30 PM", or just the start when the CMS has no end time. */
export const formatTimeRange = (event: Pick<ClubEvent, 'startTime' | 'endTime'>) =>
  event.endTime ? `${event.startTime} – ${event.endTime}` : event.startTime;

const rupees = (amount: number) => `₹${amount.toFixed(2)}`;

/** "Members: ₹350.00, Non Members: ₹550.00", or the CMS's free-text fee when it has one. */
export function formatFee(fee: EventFee | undefined) {
  if (!fee) return 'N/A';
  if (fee.note) return fee.note;
  return `Members: ${rupees(fee.member)}, Non Members: ${rupees(fee.nonMember)}`;
}

/**
 * Splits a CMS title into the series label and the headline:
 * "Special Talk 1 - “War of Visibility…” with Viswanathan Ganesan"
 * → { label: "Special Talk 1", headline: "“War of Visibility…” with Viswanathan Ganesan" }.
 * Titles without a " - " keep the whole text as the headline and use the event kind as the label.
 */
export function splitTitle(event: Pick<ClubEvent, 'title' | 'kind'>) {
  const match = event.title.match(/^(.{2,40}?)\s+[-–]\s+(.+)$/);
  return match ? { label: match[1], headline: match[2] } : { label: event.kind, headline: event.title };
}
