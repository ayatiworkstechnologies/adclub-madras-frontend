import { expect, test, type Page } from '@playwright/test';
import { adminApi, cms, json, publicApi, republish, uploaded } from '../support/api';
import { authFile, marker, shortMarker } from '../support/env';
import { drawImage } from '../support/files';
import { scrollThrough, watchViolations } from '../support/public';

/*
 * The CMS workflow, against the isolated copy of the content. Every test puts back what it
 * changed, by publishing the earlier content again, so the copy ends as it started.
 */
test.describe.configure({ mode: 'serial' });

/**
 * Reloads a public page until its HTML has (or no longer has) `text`: publishing refreshes the
 * site in the background. When shown, the text must also become visible; some pages reveal
 * their header and copy with an entrance animation, so this waits for it rather than a fixed time.
 */
async function expectOnSite(page: Page, path: string, text: string, shown = true) {
  await expect
    .poll(
      async () => {
        const response = await page.goto(path);
        expect(response?.status()).toBe(200);
        return (await page.content()).includes(text);
      },
      { message: `${path} ${shown ? 'has' : 'does not have'} “${text}”`, timeout: 45_000, intervals: [500, 1000, 2000] },
    )
    .toBe(shown);
  if (shown) {
    await scrollThrough(page); // sections further down are revealed as they scroll into view
    await expect(page.getByText(text).filter({ visible: true }).first(), `${path} shows “${text}”`).toBeVisible();
  }
}

test('a publisher edits, guards, saves, previews, publishes and restores the homepage introduction in the editor', async ({ browser }) => {
  const api = await adminApi('publisher');
  const original = await cms.section(api, 'homepage', 'hero');
  const text = marker('homepage introduction');

  const context = await browser.newContext({ storageState: authFile('publisher') });
  const page = await context.newPage();
  const violations = await watchViolations(page);
  const visitor = await (await browser.newContext()).newPage();

  await page.goto('/admin/pages/homepage/hero');
  // Typing before React has taken over the server-rendered field puts the text in front of the old one.
  await page.waitForLoadState('networkidle');
  const field = page.getByLabel('Introduction', { exact: true });
  await expect(field).toHaveValue(original.data.description);
  await field.fill(text);

  // Unsaved changes: leaving through the menu asks first, and staying keeps the text.
  await page.getByRole('link', { name: 'Dashboard', exact: true }).first().click();
  const leave = page.getByRole('dialog', { name: 'Leave without saving?' });
  await expect(leave).toBeVisible();
  await leave.getByRole('button', { name: 'Cancel' }).click();
  await expect(page).toHaveURL(/\/admin\/pages\/homepage\/hero$/);
  await expect(field).toHaveValue(text);

  // Save draft: the website keeps the published text.
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText('Draft saved')).toBeVisible();
  const published = await cms.published(await publicApi(), 'homepage');
  expect(published.sections.hero.description).toBe(original.data.description);
  await expectOnSite(visitor, '/', text, false);

  // Preview opens the draft in its own tab.
  const [preview] = await Promise.all([context.waitForEvent('page'), page.getByRole('button', { name: 'Preview', exact: true }).click()]);
  await preview.waitForURL(/\/cms-preview\/homepage$/);
  await expect(preview.locator('body')).toContainText(text);
  await preview.close();

  // Publish: the website shows it.
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByText('“Hero” published')).toBeVisible();
  await expectOnSite(visitor, '/', text);

  // History: the earlier version comes back as a draft, and publishing it restores the website.
  await page.getByRole('button', { name: 'History' }).click();
  const history = page.getByRole('dialog');
  await history.getByRole('list', { name: 'Saved versions' }).getByRole('button', { name: new RegExp(`Version ${original.revision}\\b`) }).click();
  await history.getByRole('button', { name: 'Restore as draft' }).click();
  await expect(page.getByText(`Version ${original.revision} restored as a draft`)).toBeVisible();
  await expect(field).toHaveValue(original.data.description);
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Publish', exact: true }).click();
  await expectOnSite(visitor, '/', text, false);
  await expectOnSite(visitor, '/', original.data.description);
  expect(await violations(), 'Content Security Policy violations in the editor').toEqual([]);

  await context.close();
});

test('an editor saves drafts but cannot publish, in the editor or through the API', async ({ browser }) => {
  const editor = await adminApi('editor');
  const publisher = await adminApi('publisher');
  const original = await cms.section(publisher, 'events', 'intro');
  const text = marker('editor draft');

  const page = await (await browser.newContext({ storageState: authFile('editor') })).newPage();
  await page.goto('/admin/pages/events/intro');
  await expect(page.getByText('A publisher puts saved drafts on the website.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Publish/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Unpublish' })).toHaveCount(0);

  const saved = await cms.save(editor, 'events', 'intro', original.version, { ...original.data, text });
  const refused = await editor.post('/api/v1/admin/content/pages/events/sections/intro/publish', { data: { version: saved.version } });
  expect(refused.status()).toBe(403);
  expect((await editor.post('/api/v1/admin/content/pages/events/sections/intro/unpublish', { data: { version: saved.version } })).status()).toBe(403);
  const site = await cms.published(await publicApi(), 'events');
  expect(site.sections.intro.text).toBe(original.data.text);

  await republish(publisher, 'events', 'intro', original.data);
});

test('two people editing the same section: the second save is refused, and nothing is overwritten', async ({ browser }) => {
  const api = await adminApi('admin');
  const original = await cms.section(api, 'gallery', 'grid');
  const [first, second] = await Promise.all(
    (['admin', 'publisher'] as const).map(async (role) => (await browser.newContext({ storageState: authFile(role) })).newPage()),
  );
  for (const page of [first, second]) {
    await page.goto('/admin/pages/gallery/grid');
    await page.waitForLoadState('networkidle'); // as above: let React take over the field first
    await expect(page.getByLabel('Text', { exact: true })).toHaveValue(original.data.text);
  }
  const mine = marker('first editor');
  await first.getByLabel('Text', { exact: true }).fill(mine);
  await first.getByRole('button', { name: 'Save draft' }).click();
  await expect(first.getByText('Draft saved')).toBeVisible();

  await second.getByLabel('Text', { exact: true }).fill(marker('second editor'));
  await second.getByRole('button', { name: 'Save draft' }).click();
  await expect(second.getByText(/Someone else changed this/)).toBeVisible();
  expect((await cms.section(api, 'gallery', 'grid')).data.text).toBe(mine);

  await second.getByRole('button', { name: /Load the latest/ }).first().click();
  await expect(second.getByLabel('Text', { exact: true })).toHaveValue(mine);

  await republish(api, 'gallery', 'grid', original.data);
});

/** One text field of each CMS module, and a page of the website that shows it. */
// Legal policies and site settings need the site settings permission, which publishers do not have.
const MODULES: { name: string; slug: string; key: string; path: string; field: string; highlight?: boolean; role?: 'admin' }[] = [
  { name: 'Homepage', slug: 'homepage', key: 'education', path: '/', field: 'statement' },
  { name: 'About Us', slug: 'about', key: 'legacy', path: '/about', field: 'text' },
  { name: 'PGDA', slug: 'pgda', key: 'hero', path: '/pgda/2026-2027', field: 'intro' },
  { name: 'Events', slug: 'events', key: 'intro', path: '/events', field: 'text' },
  { name: 'Gallery', slug: 'gallery', key: 'grid', path: '/gallery', field: 'text' },
  { name: 'Membership', slug: 'membership', key: 'banner', path: '/membership', field: 'eyebrow' },
  { name: 'Careers', slug: 'careers', key: 'intro', path: '/careers', field: 'text' },
  { name: 'Press', slug: 'press', key: 'list', path: '/press', field: 'text' },
  // Headings must highlight a word, so this one is saved with stars and shown without them.
  { name: 'Headline', slug: 'headline', key: 'list', path: '/headline', field: 'heading', highlight: true },
  { name: 'Legal policies', slug: 'legal', key: 'privacy-policy', path: '/privacy-policy', field: 'title', role: 'admin' },
  { name: 'Site settings (footer)', slug: 'settings', key: 'footer', path: '/contact', field: 'quick_links_title', role: 'admin' },
  { name: 'Site settings (header)', slug: 'settings', key: 'header', path: '/about', field: 'contact_label', role: 'admin' },
];

for (const m of MODULES) {
  test(`${m.name}: a draft stays private, publishing shows it on the website, and the earlier version can be restored`, async ({ page }) => {
    const api = await adminApi(m.role ?? 'publisher');
    const site = await publicApi();
    const original = await cms.section(api, m.slug, m.key);
    expect(original.status).toBe('published');
    if (m.role) {
      const publisher = await adminApi('publisher');
      expect((await publisher.put(`/api/v1/admin/content/pages/${m.slug}/sections/${m.key}`, { data: { version: original.version, data: original.data } })).status()).toBe(403);
    }
    const text = shortMarker(); // some fields allow only a short line
    const value = m.highlight ? `*${text}*` : text;

    try {
      // Draft: neither the public API nor the website shows it; the preview does.
      const draft = await cms.save(api, m.slug, m.key, original.version, { ...original.data, [m.field]: value });
      expect((await cms.published(site, m.slug)).sections[m.key][m.field]).toBe(original.data[m.field]);
      await expectOnSite(page, m.path, text, false);
      const preview = await api.get(`/cms-preview/${m.slug}`);
      expect(preview.status()).toBe(200);
      expect(await preview.text()).toContain(text);

      // Publish.
      await cms.publish(api, m.slug, m.key, draft.version);
      expect((await cms.published(site, m.slug)).sections[m.key][m.field]).toBe(value);
      await expectOnSite(page, m.path, text);

      // Restore the version that was published before, and publish it again.
      const now = await cms.section(api, m.slug, m.key);
      const restored = await cms.restore(api, m.slug, m.key, now.version, original.revision!);
      expect(restored.data[m.field]).toBe(original.data[m.field]);
      await cms.publish(api, m.slug, m.key, restored.version);
      expect((await cms.published(site, m.slug)).sections[m.key][m.field]).toBe(original.data[m.field]);
      await expectOnSite(page, m.path, text, false);
    } finally {
      // Puts the earlier text back if a step above failed; does nothing when the restore worked.
      await republish(api, m.slug, m.key, original.data);
    }
  });
}

test('an upcoming event: private as a draft, shown alone in Upcoming Events once published, gone after unpublishing', async ({ page }) => {
  const api = await adminApi('publisher');
  const site = await publicApi();
  const events = await json(await api.get('/api/v1/admin/content/pages/events/collections/events'));
  const template = await cms.section(api, 'events', events.records[0].key);
  const day = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  const title = marker('Upcoming event');
  const slug = title.toLowerCase().replace(/\W+/g, '-');

  const draft = await cms.createRecord(api, 'events', 'events', {
    ...template.data,
    title,
    slug,
    start_date: day,
    end_date: '',
    registration_link: '',
    streaming_link: '',
    seo_title: '',
    seo_description: '',
  });
  expect((await site.get(`/events/${slug}`)).status()).toBe(404);

  const live = await cms.publish(api, 'events', draft.key, draft.version);
  await expect
    .poll(async () => (await site.get(`/events/${slug}`)).status(), { message: 'the event page appears', timeout: 45_000 })
    .toBe(200);

  // The homepage now has an upcoming event, so it shows that event and no past one.
  await expect
    .poll(
      async () => {
        await page.goto('/');
        return page.locator('#upcoming-events a[href^="/events/"]').evaluateAll((links) => [...new Set(links.map((a) => a.getAttribute('href')))]);
      },
      { message: 'Upcoming Events shows only the new event', timeout: 45_000 },
    )
    .toEqual([`/events/${slug}`]);
  await expect(page.locator('#upcoming-events').getByRole('heading', { level: 2 })).toHaveAccessibleName('Upcoming Events.');

  const off = await cms.unpublish(api, 'events', live.key, live.version);
  await expect
    .poll(async () => (await site.get(`/events/${slug}`)).status(), { message: 'the event page is gone', timeout: 45_000 })
    .toBe(404);
  await page.goto('/');
  await expect(page.locator(`#upcoming-events a[href="/events/${slug}"]`)).toHaveCount(0);
  // Back to past events only: still headed "Upcoming Events" (the default for past events since 22 Dec 2026).
  await expect(page.locator('#upcoming-events').getByRole('heading', { level: 2 })).toHaveAccessibleName('Upcoming Events.');
  await cms.deleteRecord(api, 'events', off.key, off.version);
});

test('replacing an image: the new file shows on the website, then the original comes back', async ({ page }) => {
  const api = await adminApi('publisher');
  const original = await cms.section(api, 'membership', 'banner');
  const image = await uploaded(api, await drawImage(page, 'image/jpeg', marker('banner')));
  expect(image.is_public).toBe(false);

  const saved = await cms.save(api, 'membership', 'banner', original.version, { ...original.data, image: image.id });
  await cms.publish(api, 'membership', 'banner', saved.version); // agrees to make the file public, as the admin is asked
  const now = await json(await api.get(`/api/v1/admin/media/${image.id}`));
  expect(now.is_public).toBe(true);
  const key = new URL(now.public_url, 'http://x').pathname.split('/')[4];

  await expect
    .poll(async () => (await page.goto('/membership'), await page.content()).includes(key), { message: 'the banner uses the new file', timeout: 45_000 })
    .toBe(true);
  const banner = page.locator(`img[src*="${key}"], source[srcset*="${key}"]`).first();
  await expect(banner).toBeAttached();

  await republish(api, 'membership', 'banner', original.data);
  await expect
    .poll(async () => (await page.goto('/membership'), await page.content()).includes(key), { message: 'the original banner is back', timeout: 45_000 })
    .toBe(false);
});

test('publishing all records of a module refreshes the site and the dashboard counts them', async () => {
  const api = await adminApi('publisher');
  const list = await json(await api.get('/api/v1/admin/content/pages/press/collections/articles'));
  const site = await cms.published(await publicApi(), 'press');
  expect(site.collections.articles.length).toBe(list.published);
  const summary = await json(await (await adminApi('super_admin')).get('/api/v1/admin/dashboard/summary'));
  const counted = summary.content.collections.find((c: { key: string }) => c.key === 'articles');
  expect(counted.published).toBe(list.published);
});

test.afterAll(async () => {
  // Nothing of the tests may be left on the website.
  const site = await publicApi();
  for (const slug of new Set(MODULES.map((m) => m.slug))) {
    expect(JSON.stringify(await cms.published(site, slug))).not.toContain('E2E ');
  }
});
