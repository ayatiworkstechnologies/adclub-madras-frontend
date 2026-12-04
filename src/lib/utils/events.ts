import type { EventItem } from '@/types/homepage';

/** The homepage composition has four paper slots. */
export const MAX_FEATURED_EVENTS = 4;

/**
 * Events eligible for the homepage: still upcoming on `today` (ISO
 * `YYYY-MM-DD`, compared as strings), in content order, at most four.
 * Sample design-preview entries are always kept so the layout can be reviewed.
 */
export function selectFeaturedEvents(events: EventItem[], today: string): EventItem[] {
  return events.filter((e) => e.isSample || (e.endDate ?? e.startDate) >= today).slice(0, MAX_FEATURED_EVENTS);
}

/**
 * Ticket date as printed in the design (`MM/DD/YYYY`), straight from the ISO
 * string so server and client always agree (no time zone conversion).
 */
export function formatTicketDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
}

/** Date range for multi-day events, e.g. `08/08/2026 – 08/10/2026`. */
export function formatTicketDateRange(start: string, end?: string): string {
  return end && end !== start ? `${formatTicketDate(start)} – ${formatTicketDate(end)}` : formatTicketDate(start);
}
