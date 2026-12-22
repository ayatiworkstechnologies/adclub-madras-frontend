import { expect, test } from '@playwright/test';
import { currentEvents, eventTiming, latestEvents } from '../../src/lib/events/timing';
import { publicApi } from '../support/api';
import { openPublicPage } from '../support/public';

interface Record { slug: string; start_date: string; end_date: string; start_time: string; end_time: string }
const timed = (r: Record) => ({ ...r, date: r.start_date, endDate: r.end_date || undefined, startTime: r.start_time, endTime: r.end_time });

/**
 * The homepage tickets. Events on now or still to come, soonest first, at most four, headed
 * "Upcoming Events"; past events never appear beside them. With none to come, the four latest
 * events (the owner's decision of 21 Dec 2026), under the section's heading for past events
 * ("Upcoming Events" by default, the owner's decision of 22 Dec 2026). The admin suite adds
 * an upcoming event and checks this again.
 */
test('the homepage event tickets show the right events under the right heading', async ({ page }) => {
  const api = await publicApi();
  const homepage = (await (await api.get('/api/v1/content/homepage')).json()).sections['upcoming-events'];
  const events = ((await (await api.get('/api/v1/content/events')).json()).collections.events as Record[]).map(timed);
  const upcoming = currentEvents(events);
  const expected = (upcoming.length ? upcoming : latestEvents(events)).slice(0, 4).map((e) => `/events/${e.slug}`);

  await openPublicPage(page, '/');
  const section = page.locator('#upcoming-events');
  await section.scrollIntoViewIfNeeded();
  const shown = await section.locator('a[href^="/events/"]').evaluateAll((links) => [...new Set(links.map((a) => a.getAttribute('href')))]);
  expect(shown.sort()).toEqual([...expected].sort());

  // The published heading, without its highlighting stars; shown in capitals.
  const heading = (upcoming.length ? homepage.heading : homepage.recent_heading).replace(/\*/g, '');
  await expect(section.getByRole('heading', { level: 2 })).toHaveAccessibleName(heading);
  const other = (upcoming.length ? homepage.recent_heading : homepage.heading).replace(/\*/g, '');
  if (other !== heading) await expect(page.getByRole('heading', { name: other })).toHaveCount(0);

  if (upcoming.length) {
    const past = new Set(events.filter((e) => eventTiming(e) === 'past').map((e) => `/events/${e.slug}`));
    expect(shown.filter((href) => past.has(href!)), 'past events beside upcoming ones').toEqual([]);
  }
});
