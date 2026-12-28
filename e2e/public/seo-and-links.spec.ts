import { expect, test } from '@playwright/test';
import { PUBLIC_PAGES } from '../support/public';

// Server answers and HTML: the same in every browser, so checked once.
test.beforeEach(() => test.skip(test.info().project.name !== 'desktop-chromium', 'Checked once, in desktop Chromium'));

test('robots.txt keeps private areas out and sitemap.xml lists the public pages', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  for (const path of ['/admin', '/cms-preview', '/member/', '/login', '/set-password', '/api/']) expect(robots).toContain(`Disallow: ${path}`);
  expect(robots).not.toMatch(/Disallow: \/member\s*$/m); // would also block /membership

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const body = await sitemap.text();
  for (const { path } of PUBLIC_PAGES) expect(body).toContain(`${path === '/' ? '' : path}</loc>`);
  expect(body).toMatch(/\/events\/[a-z0-9-]+<\/loc>/);
  expect(body).toMatch(/\/gallery\/[a-z0-9-]+<\/loc>/);
  expect(body).not.toMatch(/\/(admin|login|cms-preview|member)\b/);
});

test('every public page has its own title, description and sharing tags', async ({ request }) => {
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  for (const { path } of PUBLIC_PAGES) {
    const html = await (await request.get(path)).text();
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    expect(title, `${path} title`).toBeTruthy();
    expect(description, `${path} description`).toBeTruthy();
    expect(html, `${path} og:title`).toMatch(/<meta property="og:title" content="[^"]+"/);
    expect(html, `${path} must be indexable`).not.toMatch(/<meta name="robots" content="[^"]*noindex/);
    expect(titles.get(title!), `${path} repeats the title of ${titles.get(title!)}`).toBeUndefined();
    expect(descriptions.get(description!), `${path} repeats the description of ${descriptions.get(description!)}`).toBeUndefined();
    titles.set(title!, path);
    descriptions.set(description!, path);
  }
});

test('sign-in, admin and preview pages are not indexed', async ({ request }) => {
  for (const path of ['/login', '/set-password']) {
    expect(await (await request.get(path)).text(), path).toMatch(/<meta name="robots" content="noindex/);
  }
  const admin = await request.get('/admin/dashboard', { maxRedirects: 0 });
  expect([307, 308]).toContain(admin.status());
  expect(admin.headers().location).toContain('/login');
});

test('every internal link on the public pages works and none leads to private areas', async ({ request }) => {
  const links = new Set<string>();
  for (const { path } of PUBLIC_PAGES) {
    const html = await (await request.get(path)).text();
    for (const [, href] of html.matchAll(/<a[^>]+href="(\/[^"#?]*)/g)) links.add(href);
  }
  expect(links.size).toBeGreaterThan(20);
  const broken: string[] = [];
  for (const href of links) {
    // The one exception: the Member Login button leads to the sign-in page (the owner's decision of 23 Dec 2026).
    if (href !== '/login') expect(href, 'link to a private area').not.toMatch(/^\/(admin|login|member\/|member$|cms-preview|set-password)/);
    const status = (await request.get(href)).status();
    if (status >= 400) broken.push(`${href} ${status}`);
  }
  expect(broken).toEqual([]);
});

test('pages send the security headers', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['x-powered-by']).toBeUndefined();
  const api = (await request.get('/api/v1/content/homepage')).headers();
  expect(api['x-content-type-options']).toBe('nosniff');
});
