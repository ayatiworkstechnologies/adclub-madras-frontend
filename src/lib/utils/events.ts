/** The homepage composition has four paper slots. */
export const MAX_FEATURED_EVENTS = 4;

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
