/**
 * Whether an event is still to come, on now or over, at the club's local time (Chennai).
 * Must agree with `timing()` in the backend's `app/modules/content/events.py`.
 * No imports, so the check script can run it directly with Node.
 */

/** India keeps UTC+5:30 all year. */
export const CLUB_UTC_OFFSET_MINUTES = 330;

export type EventTiming = 'upcoming' | 'ongoing' | 'past';

export interface TimedEvent {
  /** `YYYY-MM-DD` */
  date: string;
  /** Last day of an event over several days. */
  endDate?: string;
  /** "6:00 PM" */
  startTime?: string;
  endTime?: string;
}

/** "6:00 PM" or "18:00" → minutes after midnight. */
export function clockMinutes(value?: string): number | null {
  const match = value?.trim().match(/^(\d{1,2}):(\d{2})\s*([AP]M)?$/i);
  if (!match) return null;
  let hours = Number(match[1]) % (match[3] ? 12 : 24);
  if (match[3]?.toUpperCase() === 'PM') hours += 12;
  return hours * 60 + Number(match[2]);
}

/** A local day and time at the club as an instant (milliseconds). */
function clubInstant(day: string, minutes: number): number {
  const [year, month, date] = day.split('-').map(Number);
  return Date.UTC(year, month - 1, date, 0, minutes) - CLUB_UTC_OFFSET_MINUTES * 60_000;
}

/** Without an end time an event lasts until the end of its last day. */
export function eventTiming(event: TimedEvent, now: number = Date.now()): EventTiming {
  const start = clubInstant(event.date, clockMinutes(event.startTime) ?? 0);
  const finish = clockMinutes(event.endTime);
  const end = clubInstant(event.endDate || event.date, finish ?? 24 * 60);
  if (now < start) return 'upcoming';
  return now < end ? 'ongoing' : 'past';
}

/** Events that are on now or still to come, soonest first. */
export function currentEvents<T extends TimedEvent>(events: T[], now: number = Date.now()): T[] {
  return events
    .filter((event) => eventTiming(event, now) !== 'past')
    .sort((a, b) => clubInstant(a.date, clockMinutes(a.startTime) ?? 0) - clubInstant(b.date, clockMinutes(b.startTime) ?? 0));
}

/** The most recent events first, for when nothing is on or ahead. */
export function latestEvents<T extends TimedEvent>(events: T[]): T[] {
  return events.toSorted((a, b) => clubInstant(b.date, clockMinutes(b.startTime) ?? 0) - clubInstant(a.date, clockMinutes(a.startTime) ?? 0));
}
