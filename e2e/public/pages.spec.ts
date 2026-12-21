import { expect, test } from '@playwright/test';
import { publicApi } from '../support/api';
import { PUBLIC_PAGES, brokenImages, hiddenAnimated, horizontalOverflow, openPublicPage, pendingImagesInView, scrollThrough, watchErrors } from '../support/public';

/** One published CMS text per page, read from the public API, that the page must show. */
const firstLine = (value: string) => value.replace(/\*/g, '').split('\n').map((line) => line.trim()).find(Boolean)!.slice(0, 50);
// Published content as the public API gives it: plain JSON, read by path.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Content = any;
const CMS_TEXT: Record<string, (content: Content, settings: Content) => string> = {
  '/': (c) => c.sections.hero.description,
  '/about': (c) => c.sections.journey.intro,
  '/pgda/2026-2027': (c) => c.sections.hero.intro,
  '/events': (c) => c.sections.intro.text,
  '/gallery': (c) => c.sections.grid.text,
  '/membership': (c) => c.sections['united-by-creativity'].text,
  '/careers': (c) => c.sections.intro.text,
  '/press': (c) => c.sections.list.text,
  '/headline': (c) => c.collections.issues[0].title,
  '/contact': (_, s) => s.sections.contact.email,
  '/privacy-policy': (c) => c.sections['privacy-policy'].title,
  '/terms': (c) => c.sections.terms.title,
  '/refund-cancellation': (c) => c.sections['refund-cancellation'].title,
};
const CMS_SLUG: Record<string, string> = {
  '/': 'homepage', '/about': 'about', '/pgda/2026-2027': 'pgda', '/events': 'events', '/gallery': 'gallery',
  '/membership': 'membership', '/careers': 'careers', '/press': 'press', '/headline': 'headline', '/contact': 'settings',
  '/privacy-policy': 'legal', '/terms': 'legal', '/refund-cancellation': 'legal',
};

for (const { name, path } of PUBLIC_PAGES) {
  test(`${name} shows its published content, images and animations without errors`, async ({ page }) => {
    const errors = watchErrors(page);
    const api = await publicApi();
    const [content, settings] = await Promise.all([
      api.get(`/api/v1/content/${CMS_SLUG[path]}`).then((r) => r.json()),
      api.get('/api/v1/content/settings').then((r) => r.json()),
    ]);

    await openPublicPage(page, path);
    await expect(page.locator('header').first()).toBeVisible();
    await expect(page.locator('footer').first()).toBeAttached();
    await expect(page.locator('body')).toContainText(firstLine(CMS_TEXT[path](content, settings)));

    await scrollThrough(page);
    await expect.poll(() => hiddenAnimated(page), { message: 'animated elements still hidden after scrolling' }).toBe(0);
    await expect.poll(() => pendingImagesInView(page), { message: 'images in view still loading', timeout: 45_000 }).toEqual([]);
    expect(await brokenImages(page), 'images that failed to load').toEqual([]);
    expect(await horizontalOverflow(page), 'sideways scrolling in px').toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('with reduced motion, animated content is visible straight away', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openPublicPage(page, '/');
  expect(await page.locator('[data-anim-hide]').count()).toBeGreaterThan(0);
  expect(await hiddenAnimated(page)).toBe(0);
});
