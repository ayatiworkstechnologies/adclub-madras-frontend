import { expect, test } from '@playwright/test';
import { adminApi, cms, json, publicApi, republish, uploaded } from '../support/api';
import { ROLES, accountEmail, authFile, marker, shortMarker } from '../support/env';
import { drawImage } from '../support/files';
import { scrollThrough } from '../support/public';

test.describe.configure({ mode: 'serial' });

test('the dashboard shows real figures, the same as the API and the lists behind them', async ({ browser }) => {
  const api = await adminApi('super_admin');
  const summary = await json(await api.get('/api/v1/admin/dashboard/summary'));
  const users = await json(await api.get('/api/v1/admin/users?page_size=100'));
  const enquiries = await json(await api.get('/api/v1/admin/enquiries?status=new&page_size=1'));
  const events = await json(await api.get('/api/v1/admin/content/pages/events/collections/events'));
  expect(summary.accounts.total).toBe(users.total);
  expect(summary.enquiries.new).toBe(enquiries.total);
  expect(summary.content.collections.find((c: { key: string }) => c.key === 'events').published).toBe(events.published);

  const page = await (await browser.newContext({ storageState: authFile('super_admin') })).newPage();
  await page.goto('/admin/dashboard');
  const figure = (label: string) => page.locator('dl > div').filter({ has: page.locator('dt', { hasText: label }) }).locator('dd').first();
  await expect(figure('New enquiries')).toHaveText(String(summary.enquiries.new));
  await expect(figure('CMS accounts')).toHaveText(String(summary.accounts.total));
  const published = page.locator('dl > div').filter({ has: page.getByRole('link', { name: 'Page sections', exact: true }) }).locator('dd');
  await expect(published).toHaveText(String(summary.content.sections_published));
});

test('users and roles: every test account is listed with its role, and each role sees only what it may', async ({ browser }) => {
  const page = await (await browser.newContext({ storageState: authFile('super_admin') })).newPage();
  await page.goto('/admin/users');
  for (const role of ROLES) await expect(page.getByText(accountEmail(role)).filter({ visible: true }).first()).toBeVisible();

  const roles = await json<{ code: string }[]>(await (await adminApi('admin')).get('/api/v1/admin/roles'));
  expect(roles.map((r) => r.code).sort()).toEqual(['admin', 'editor', 'publisher', 'super_admin']);
  const me = async (role: (typeof ROLES)[number]) => json<{ permissions: string[] }>(await (await adminApi(role)).get('/api/v1/auth/me'));
  expect((await me('editor')).permissions).not.toContain('content.publish');
  expect((await me('publisher')).permissions).toContain('content.publish');
  expect((await me('publisher')).permissions).not.toContain('users.view');
  expect((await me('admin')).permissions).not.toContain('users.manage');
  expect((await me('super_admin')).permissions).toContain('users.manage');
});

test('changes are written to the audit log, with who made them', async ({ browser }) => {
  const api = await adminApi('super_admin');
  // A section no other test edits: workers run in parallel, and a shared one answers 409 to whichever saves second.
  const original = await cms.section(api, 'about', 'facilities');
  await cms.save(api, 'about', 'facilities', original.version, { ...original.data, intro: marker('audit') });
  const log = await json(await api.get('/api/v1/admin/audit-logs?page_size=5'));
  expect(log.items[0]).toMatchObject({ administrator: 'E2E Super Admin' });
  expect(Date.now() - Date.parse(log.items[0].created_at)).toBeLessThan(60_000);
  await republish(api, 'about', 'facilities', original.data);

  const page = await (await browser.newContext({ storageState: authFile('super_admin') })).newPage();
  await page.goto('/admin/audit-log');
  await expect(page.getByText('E2E Super Admin').first()).toBeVisible();
  expect((await (await adminApi('publisher')).get('/api/v1/admin/audit-logs')).status()).toBe(403);
});

test('site settings: the header and footer change on every page, then return', async ({ page }) => {
  const api = await adminApi('admin');
  const header = await cms.section(api, 'settings', 'header');
  const footer = await cms.section(api, 'settings', 'footer');
  const button = shortMarker();
  const links = marker('Links');

  try {
    const h = await cms.save(api, 'settings', 'header', header.version, { ...header.data, contact_label: button });
    await cms.publish(api, 'settings', 'header', h.version);
    const f = await cms.save(api, 'settings', 'footer', footer.version, { ...footer.data, quick_links_title: links });
    await cms.publish(api, 'settings', 'footer', f.version);

    for (const path of ['/', '/gallery', '/membership']) {
      await expect
        .poll(async () => {
          await page.goto(path);
          const html = await page.content();
          return html.includes(button) && html.includes(links);
        }, { message: `${path} has the new header and footer`, timeout: 45_000 })
        .toBe(true);
      // Both are revealed by animations (the footer as it scrolls into view), so wait for them to show.
      await expect(page.locator('header').first().getByText(button)).toBeVisible();
      await scrollThrough(page);
      await expect(page.locator('footer').first().getByText(links).filter({ visible: true }).first()).toBeVisible();
    }
  } finally {
    await republish(api, 'settings', 'header', header.data);
    await republish(api, 'settings', 'footer', footer.data);
  }
  await expect.poll(async () => (await page.goto('/gallery'), (await page.content()).includes(button) || (await page.content()).includes(links)), { timeout: 45_000 }).toBe(false);
});

test('SEO: the site title and share image appear in page metadata, then return', async ({ page }) => {
  const api = await adminApi('admin');
  const original = await cms.section(api, 'settings', 'seo');
  const image = await uploaded(api, await drawImage(page, 'image/jpeg', marker('share image')));
  const title = marker('Site title');

  const shareImage = () => page.evaluate(() => document.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '');

  const saved = await cms.save(api, 'settings', 'seo', original.version, { ...original.data, title, share_image: image.id });
  await cms.publish(api, 'settings', 'seo', saved.version);
  try {
    const key = new URL((await json(await api.get(`/api/v1/admin/media/${image.id}`))).public_url, 'http://x').pathname.split('/')[4];
    await expect
      .poll(async () => (await page.goto('/gallery'), [await page.title(), await shareImage()]), {
        message: 'the gallery uses the new title and share image',
        timeout: 45_000,
      })
      .toEqual([expect.stringContaining(title), expect.stringContaining(key)]);
    const shared = await (await publicApi()).get(new URL(await shareImage()).pathname);
    expect(shared.status()).toBe(200);
    expect(shared.headers()['content-type']).toMatch(/^image\/(jpeg|png)$/);
  } finally {
    await republish(api, 'settings', 'seo', original.data);
  }
  await expect.poll(async () => (await page.goto('/gallery'), await page.title()), { timeout: 45_000 }).not.toContain(title);
  expect(await shareImage()).not.toContain(String(image.id));
});

test('gallery period: switched on, only recent albums are public; switched off, every album is back', async ({ page }) => {
  const api = await adminApi('admin');
  const site = await publicApi();
  const original = await cms.section(api, 'settings', 'gallery-period');
  expect(original.data.hide_older, 'the club has not switched it on').toBe(false);

  const all: { slug: string; date: string }[] = (await cms.published(site, 'gallery')).collections.albums;
  const today = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const oldest = new Date(today);
  oldest.setFullYear(today.getFullYear() - 2);
  const first = oldest.toISOString().slice(0, 10);
  const recent = all.filter((a) => a.date >= first).map((a) => a.slug);
  const old = all.find((a) => a.date < first)!;
  expect(old, 'there are albums older than two years').toBeTruthy();

  const on = await cms.save(api, 'settings', 'gallery-period', original.version, { hide_older: true, years: '2' });
  await cms.publish(api, 'settings', 'gallery-period', on.version);
  try {
    expect((await cms.published(site, 'gallery')).collections.albums.map((a: { slug: string }) => a.slug)).toEqual(recent);
    await expect.poll(async () => (await site.get(`/gallery/${old.slug}`)).status(), { timeout: 45_000 }).toBe(404);
    await expect.poll(async () => (await page.goto('/gallery'), await page.locator(`a[href="/gallery/${old.slug}"]`).count()), { timeout: 45_000 }).toBe(0);
  } finally {
    await republish(api, 'settings', 'gallery-period', original.data);
  }
  expect((await cms.published(site, 'gallery')).collections.albums).toHaveLength(all.length);
  await expect.poll(async () => (await site.get(`/gallery/${old.slug}`)).status(), { timeout: 45_000 }).toBe(200);
});
