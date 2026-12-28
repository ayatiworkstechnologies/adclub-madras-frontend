import { expect, test } from '@playwright/test';
import { adminApi } from '../support/api';
import { authFile } from '../support/env';

/*
 * Digital Marketing in the CMS, on the isolated test stack, which has no Meta credentials. Each
 * screen must say "Not connected" and show no figures: nothing sample, estimated or zero.
 * The figures themselves are tested against a stand-in for Meta in the API's own tests
 * (tests/test_meta_ads.py).
 */

const SCREENS = [
  { path: '/admin/marketing/meta-ads', title: 'Meta Ads Dashboard' },
  { path: '/admin/marketing/campaigns', title: 'Campaigns' },
  { path: '/admin/marketing/reports', title: 'Campaign Reports' },
];

test('every Digital Marketing screen says Not connected and shows no figures', async ({ browser }) => {
  const page = await (await browser.newContext({ storageState: authFile('admin') })).newPage();
  for (const screen of SCREENS) {
    await page.goto(screen.path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(new RegExp(screen.title, 'i'));
    await expect(page.getByRole('status').filter({ hasText: 'Meta Ads is not connected' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open Integration Settings' })).toBeVisible();
    // No money and no counts appear anywhere on the page
    await expect(page.locator('main')).not.toContainText(/₹|INR\s?\d/);
  }
  await page.goto('/admin/marketing/meta-ads');
  await expect(page.getByText('Figures appear once the club’s Meta ad account is connected in Integration Settings.')).toBeVisible();
});

test('Integration Settings explains the set-up and never shows a token', async ({ browser }) => {
  const page = await (await browser.newContext({ storageState: authFile('admin') })).newPage();
  await page.goto('/admin/marketing/integration');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/integration settings/i);
  await expect(page.getByText('Not connected', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Connecting the ad account' })).toBeVisible();
  await expect(page.getByText(/meta_campaign_id=\{\{campaign\.id\}\}/)).toBeVisible();
  // Nothing to sync until the server has credentials
  await expect(page.getByRole('button', { name: 'Sync now' })).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/access_token|EAA[A-Za-z0-9]{10}/);
});

test('an admin enters the Meta details in Integration Settings; a wrong ad account is refused before Meta is asked', async ({ browser }) => {
  const page = await (await browser.newContext({ storageState: authFile('admin') })).newPage();
  await page.goto('/admin/marketing/integration');
  const panel = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Meta details' }) });
  await expect(panel.getByLabel('Ad account ID')).toHaveValue('');
  await expect(panel.getByLabel('Access token')).toHaveValue('');
  await expect(panel.getByLabel('App secret')).toHaveAttribute('type', 'password');
  await panel.getByLabel('Ad account ID').fill('12ab');
  await panel.getByLabel('Access token').fill('EAAnotarealtoken0123456789');
  await panel.getByRole('button', { name: 'Save and connect' }).click();
  await expect(panel.getByRole('alert')).toHaveText(/Enter the ad account ID as act_/);
  // Nothing was saved, and the typed token appears nowhere on the page but its own box
  await page.reload();
  await expect(page.getByText('Not connected', { exact: true })).toBeVisible();
  await expect(page.locator('main')).not.toContainText('EAAnotarealtoken0123456789');
  const api = await adminApi('publisher');
  expect((await api.get('/api/v1/admin/meta/credentials')).status()).toBe(403);
});

test('publishers read the figures but not the integration; editors see neither', async ({ browser }) => {
  const publisher = await (await browser.newContext({ storageState: authFile('publisher') })).newPage();
  await publisher.goto('/admin/marketing/meta-ads');
  await expect(publisher.getByRole('heading', { level: 1 })).toHaveText(/meta ads dashboard/i);
  await expect(publisher.getByRole('link', { name: 'Open Integration Settings' })).toHaveCount(0);
  await publisher.goto('/admin/marketing/integration');
  await expect(publisher.getByRole('heading', { level: 1 })).toHaveText(/page not found/i);

  const editor = await (await browser.newContext({ storageState: authFile('editor') })).newPage();
  await editor.goto('/admin/marketing/reports');
  await expect(editor.getByRole('heading', { level: 1 })).toHaveText(/page not found/i);

  const api = await adminApi('publisher');
  expect((await api.get('/api/v1/admin/meta/report')).status()).toBe(200);
  expect((await api.post('/api/v1/admin/meta/sync')).status()).toBe(403);
  expect((await (await adminApi('admin')).post('/api/v1/admin/meta/sync')).status()).toBe(409);
});

test('a Meta ad link keeps its campaign, ad set and ad IDs for the PGDA form, and drops anything else', async ({ page }) => {
  await page.goto('/?utm_source=ig&utm_medium=paid_social&utm_campaign=PGDA%20Jan&meta_campaign_id=120001&meta_adset_id=230001&meta_ad_id=abc&fbclid=xyz');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('adclub:campaign'))).not.toBeNull();
  const saved = JSON.parse((await page.evaluate(() => localStorage.getItem('adclub:campaign')))!);
  expect(saved).toMatchObject({ utm_source: 'ig', utm_campaign: 'PGDA Jan', meta_campaign_id: '120001', meta_adset_id: '230001', meta_ad_id: '' });
  expect(JSON.stringify(saved)).not.toContain('xyz');
});
