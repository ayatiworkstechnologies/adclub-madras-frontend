import { expect, test } from '@playwright/test';
import { publicApi } from '../support/api';
import { brokenImages, horizontalOverflow, openPublicPage, pendingImagesInView, scrollThrough, watchErrors } from '../support/public';

test('an event opens from the calendar on its own page', async ({ page }) => {
  const errors = watchErrors(page);
  await openPublicPage(page, '/events');
  const link = page.locator('main a[href^="/events/"]').first();
  const href = await link.getAttribute('href');
  expect(href).toMatch(/^\/events\/[a-z0-9-]+$/);
  await page.goto(href!);
  // One main heading, the event's title; the banner headline above it looks the same as before.
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1#event-title')).toBeVisible();
  await expect(page.locator('#page-banner-title')).toBeVisible();
  await scrollThrough(page);
  await expect.poll(() => pendingImagesInView(page), { timeout: 30_000 }).toEqual([]);
  expect(await brokenImages(page)).toEqual([]);
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('every published event has its own page, headed by its title', async ({ request }) => {
  test.skip(test.info().project.name !== 'desktop-chromium', 'Content check, the same in every browser');
  // 103 pages one after another. After a publish or a fresh test database, each is rebuilt on its
  // first visit (about half a second), which leaves too little of the default 90 s.
  test.setTimeout(180_000);
  const api = await publicApi();
  const events: { slug: string; title: string }[] = (await (await api.get('/api/v1/content/events')).json()).collections.events;
  expect(events.length).toBeGreaterThan(0);
  const text = (html: string) =>
    html
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ')
      .trim();
  for (const event of events) {
    const response = await request.get(`/events/${event.slug}`);
    expect(response.status(), event.slug).toBe(200);
    const heading = /<h1[^>]*id="event-title"[^>]*>([\s\S]*?)<\/h1>/.exec(await response.text());
    expect(heading, `${event.slug} has a heading`).not.toBeNull();
    // The heading is the title without its series prefix ("#ADTALKS 17 - "), ending in a full stop.
    const shown = text(heading![1]).replace(/\.$/, '');
    expect(shown.length, `${event.slug} heading`).toBeGreaterThan(3);
    expect(event.title.replace(/\s+/g, ' ').trim(), event.slug).toContain(shown);
  }
});

test('an album opens from the gallery with its photographs', async ({ page }) => {
  const errors = watchErrors(page);
  const api = await publicApi();
  const albums: { slug: string; photos: unknown[] }[] = (await (await api.get('/api/v1/content/gallery')).json()).collections.albums;
  const album = albums.find((a) => a.photos.length >= 3)!;
  await openPublicPage(page, '/gallery');
  const link = page.locator(`main a[href="/gallery/${album.slug}"]`).first();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page).toHaveURL(new RegExp(`/gallery/${album.slug}$`));
  // After a client-side navigation Next.js keeps the gallery page in the document, hidden
  // (display: none), for the Back button. Only what is shown counts as this page.
  await expect(page.locator('h1:visible')).toHaveCount(1);
  await expect(page.locator('h1#album-title')).toBeVisible();
  await expect(page.locator('#page-banner-title:visible')).toBeVisible();
  await expect(page.locator('main img[src*="/api/v1/media/"], main img[srcset*="api%2Fv1%2Fmedia"]').first()).toBeVisible();
  await scrollThrough(page);
  await expect.poll(() => pendingImagesInView(page), { timeout: 45_000 }).toEqual([]);
  expect(await brokenImages(page)).toEqual([]);
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('the old event registration address leads to the calendar (registration is Module 2)', async ({ page }) => {
  await page.goto('/events/register');
  await expect(page).toHaveURL(/\/events$/);
});

for (const path of ['/no-such-page', '/events/no-such-event-e2e', '/gallery/no-such-album-e2e', '/programmes/adtalks']) {
  test(`${path} answers 404 with a "not found" page`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/not found/i);
  });
}
