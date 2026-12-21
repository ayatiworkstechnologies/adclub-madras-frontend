import { cacheLife, cacheTag } from 'next/cache';
import { eventsContent } from '@/data/events';
import { eventsFromCms } from '@/lib/cms/events';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import { currentEvents, latestEvents } from '@/lib/events/timing';
import { MAX_FEATURED_EVENTS } from '@/lib/utils/events';
import type { PublishedSeo } from '@/types/content';
import type { ClubEvent, EventsPageSections } from '@/types/events';
import type { EventItem } from '@/types/homepage';

/** Reads the published calendar, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedEvents(apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, 'events', timeout);
  return { content: eventsFromCms(page), seo: page.seo };
}

/**
 * The events calendar. With `CMS_ENABLED` the CMS is the only source: an event or section
 * that is not published is absent, and is not replaced by local content. Without it, the
 * page uses the archive in `src/data/events.ts`. Caching works as described in
 * `homepage.service.ts`.
 */
export async function getEventsPage(): Promise<{ content: EventsPageSections; seo: PublishedSeo | null }> {
  'use cache';
  cacheTag(contentTag('events'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { content: eventsContent, seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedEvents(CMS_API_URL);
}

export async function getEvents(): Promise<ClubEvent[]> {
  return (await getEventsPage()).content.list?.events ?? [];
}

/**
 * One event, cached on its own. It reads the CMS itself rather than through `getEventsPage()`:
 * a page for a newly published event is rendered from the build's fallback, which still holds
 * the calendar as it was at build time, and would show "not found" right after each publish.
 */
export async function getEventBySlug(slug: string): Promise<ClubEvent | undefined> {
  'use cache';
  cacheTag(contentTag('events'));
  const find = (events: ClubEvent[] = []) => events.find((event) => event.slug === slug);
  if (!CMS_API_URL) {
    cacheLife('hours');
    return find(eventsContent.list.events);
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return find((await loadPublishedEvents(CMS_API_URL)).content.list?.events);
}

/** The homepage tickets, and whether they are past events (headed "Recent Events"). */
export interface FeaturedEvents {
  events: EventItem[];
  recent: boolean;
}

/**
 * For the homepage tickets: events on now or still to come, soonest first, at most four. When
 * there are none, the four latest published events, newest first, so the tickets always show;
 * the section is then headed as recent events. Only an empty calendar shows the section's
 * "coming soon" message.
 */
export function featuredEvents(events: ClubEvent[], now = Date.now()): FeaturedEvents {
  const current = currentEvents(events, now);
  const recent = current.length === 0;
  const shown = (recent ? latestEvents(events) : current)
    .slice(0, MAX_FEATURED_EVENTS)
    .map((event) => ({
      id: event.id,
      title: event.kind,
      fullTitle: event.title,
      slug: event.slug,
      startDate: event.date,
      endDate: event.endDate,
      category: event.kind,
      location: event.venue,
      href: event.cta.href,
    }));
  return { events: shown, recent: recent && shown.length > 0 };
}

/**
 * The homepage's upcoming events, worked out again at least every five minutes so that an
 * event leaves the homepage soon after it ends. Publishing an event refreshes it at once.
 */
export async function getFeaturedEvents(): Promise<FeaturedEvents> {
  'use cache';
  cacheTag(contentTag('events'));
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return featuredEvents(await getEvents());
}
