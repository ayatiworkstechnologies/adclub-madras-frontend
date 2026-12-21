import { expect, test } from '@playwright/test';
import { adminApi, json, publicApi, uploadMedia, uploaded, type MediaItem } from '../support/api';
import { authFile, marker } from '../support/env';
import { drawImage, fakeImage, makePdf, oversizedImage } from '../support/files';
import { watchViolations } from '../support/public';

test.describe.configure({ mode: 'serial' });

// Titles come from file names, so the files are found by the run's stamp.
const label = marker('media');
const stamp = label.split(' ').pop()!;
const search = async (extra = '') =>
  json<{ items: MediaItem[]; total: number }>(await (await adminApi('super_admin')).get(`/api/v1/admin/media?search=${stamp}${extra}`));

test('PNG, JPEG, transparent WebP and PDF upload from the library; a fake image and an oversized file are refused', async ({ browser, page }) => {
  const limits = await json(await (await adminApi('super_admin')).get('/api/v1/admin/media/limits'));
  const files = [
    await drawImage(page, 'image/png', `${label} png`),
    await drawImage(page, 'image/jpeg', `${label} jpeg`),
    await drawImage(page, 'image/webp', `${label} webp`, true),
    await makePdf(page, `${label} pdf`),
    fakeImage(label),
    oversizedImage(label, limits.max_image_bytes + 1024),
  ];

  const admin = await (await browser.newContext({ storageState: authFile('super_admin') })).newPage();
  const violations = await watchViolations(admin);
  await admin.goto('/admin/media');
  await admin.locator('input[type="file"]').setInputFiles(files);
  await expect(admin.getByRole('status').filter({ hasText: 'uploaded' })).toHaveText('4 uploaded, 2 not uploaded', { timeout: 60_000 });
  const rows = admin.getByRole('list', { name: 'Uploads' }).getByRole('listitem');
  await expect(rows.filter({ hasText: files[4].name })).toContainText('not uploaded');
  await expect(rows.filter({ hasText: files[5].name })).toContainText('not uploaded');
  expect(await violations(), 'Content Security Policy violations while uploading').toEqual([]);

  const found = await search();
  expect(found.items.map((m) => m.mime_type).sort()).toEqual(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
  for (const item of found.items) expect(item.is_public, `${item.title} starts private`).toBe(false);
});

test('a transparent WebP keeps its transparency, and images get a preview and a thumbnail', async ({ page }) => {
  const api = await adminApi('super_admin');
  const { items } = await search();
  for (const item of items.filter((m) => m.kind === 'image')) {
    const preview = await api.get(item.preview_url);
    expect(preview.status()).toBe(200);
    expect(preview.headers()['content-type']).toMatch(/^image\//);
    expect(item.thumb_url, `${item.title} has a thumbnail`).toBeTruthy();
    expect((await api.get(item.thumb_url!)).status()).toBe(200);
  }

  const webp = items.find((m) => m.mime_type === 'image/webp')!;
  const original = await api.get(webp.preview_url);
  const alpha = await page.evaluate(async (bytes) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)]));
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const g = canvas.getContext('2d')!;
    g.drawImage(bitmap, 0, 0);
    return [g.getImageData(1, 1, 1, 1).data[3], g.getImageData(bitmap.width / 2, bitmap.height / 2, 1, 1).data[3]];
  }, [...(await original.body())]);
  expect(alpha, 'corner clear, middle solid').toEqual([0, 255]);
});

test('a duplicate upload is refused and points to the file already in the library', async ({ page }) => {
  const api = await adminApi('super_admin');
  const png = await drawImage(page, 'image/png', `${label} duplicate`);
  const first = await uploaded(api, png);
  const again = await uploadMedia(api, { ...png, name: 'same-bytes-other-name.png' });
  expect(again.status()).toBe(422);
  const result = await again.json();
  expect(result.uploaded).toEqual([]);
  expect(result.rejected[0].existing_id).toBe(first.id);
});

test('search, type and access filters, and pages, in the API and in the library', async ({ browser }) => {
  const all = await search();
  expect(all.total).toBe(5);
  expect((await search('&kind=document')).items.map((m) => m.mime_type)).toEqual(['application/pdf']);
  expect((await search('&kind=image')).total).toBe(4);
  expect((await search('&is_public=true')).total).toBe(0);
  const first = await search('&page_size=2&page=1');
  const second = await search('&page_size=2&page=2');
  expect(first.items).toHaveLength(2);
  expect(second.items).toHaveLength(2);
  expect(first.items.map((m) => m.id)).not.toContain(second.items[0].id);

  const page = await (await browser.newContext({ storageState: authFile('editor') })).newPage();
  await page.goto('/admin/media');
  await page.getByLabel('Search by title, file name or alt text').fill(stamp);
  for (const item of all.items) await expect(page.getByText(item.title, { exact: true }).first()).toBeVisible();
  const pictures = page.locator('main img');
  await expect(pictures.first()).toBeVisible();
  await expect.poll(() => pictures.evaluateAll((imgs) => imgs.filter((i) => !(i as HTMLImageElement).complete || (i as HTMLImageElement).naturalWidth === 0).length)).toBe(0);

  await page.getByLabel('Search by title, file name or alt text').fill('');
  const next = page.getByRole('button', { name: 'Next page' });
  await expect(next).toBeEnabled();
  const before = await page.locator('main').innerText();
  await next.click();
  await expect.poll(async () => (await page.locator('main').innerText()) !== before).toBe(true);
});

test('private files are not served publicly until a publisher makes them public', async () => {
  const api = await adminApi('publisher');
  const site = await publicApi();
  const png = (await search('&kind=image')).items.find((m) => m.mime_type === 'image/png')!;
  // A private file has no public address, and its admin address needs a signed-in session.
  expect((await json(await api.get(`/api/v1/admin/media/${png.id}`))).public_url).toBeNull();
  expect((await site.get(png.preview_url)).status()).toBe(401);

  const editor = await adminApi('editor');
  expect((await editor.put(`/api/v1/admin/media/${png.id}/visibility`, { data: { is_public: true } })).status()).toBe(403);

  const shown = await json(await api.put(`/api/v1/admin/media/${png.id}/visibility`, { data: { is_public: true } }));
  const served = await site.get(shown.public_url);
  expect(served.status()).toBe(200);
  expect(served.headers()['content-type']).toMatch(/^image\//);

  // Made private again: the address that worked a moment ago no longer does.
  const hidden = await json(await api.put(`/api/v1/admin/media/${png.id}/visibility`, { data: { is_public: false } }));
  expect(hidden.public_url).toBeNull();
  expect((await site.get(shown.public_url)).status()).toBe(404);
});

test('a file used by published content cannot be deleted or made private; an unused one can be deleted', async () => {
  const api = await adminApi('super_admin');
  const banner = (await json(await api.get('/api/v1/admin/content/pages/membership/sections/banner'))).data.image as number;
  const inUse = await api.delete(`/api/v1/admin/media/${banner}`);
  expect(inUse.status()).toBe(409);
  expect((await inUse.json()).detail).toMatch(/in use/);
  expect((await api.put(`/api/v1/admin/media/${banner}/visibility`, { data: { is_public: false } })).status()).toBe(409);
  expect((await json(await api.get(`/api/v1/admin/media/${banner}`))).is_public).toBe(true);

  const editor = await adminApi('editor');
  const pdf = (await search('&kind=document')).items[0];
  expect((await editor.delete(`/api/v1/admin/media/${pdf.id}`)).status()).toBe(403);
  expect((await api.delete(`/api/v1/admin/media/${pdf.id}`)).status()).toBe(204);
  expect((await api.get(`/api/v1/admin/media/${pdf.id}`)).status()).toBe(404);
});

test('an editor uploads private files only', async ({ page }) => {
  const editor = await adminApi('editor');
  const refused = await uploadMedia(editor, await drawImage(page, 'image/png', `${label} editor public`), true);
  expect(refused.status()).toBe(403);
  const item = await uploaded(editor, await drawImage(page, 'image/png', `${label} editor private`));
  expect(item.is_public).toBe(false);
});
