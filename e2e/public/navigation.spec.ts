import { expect, test } from '@playwright/test';
import { openPublicPage } from '../support/public';

test('the menu opens, leads to a page and closes', async ({ page }) => {
  await openPublicPage(page, '/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Site menu' });
  await expect(menu).toBeVisible();
  const main = menu.getByRole('navigation', { name: 'Main' });
  for (const label of [/about/i, /gallery/i, /contact/i]) await expect(main.getByRole('link', { name: label }).first()).toBeVisible();

  await main.getByRole('link', { name: /about/i }).first().click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(menu).toBeHidden();
  await expect(page.locator('h1').first()).toBeVisible();
});

test('the menu closes with Escape and gives focus back', async ({ page, isMobile }) => {
  test.skip(isMobile, 'No keyboard on phones');
  await openPublicPage(page, '/');
  const button = page.getByRole('button', { name: 'Open menu' });
  await button.click();
  await expect(page.getByRole('dialog', { name: 'Site menu' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Site menu' })).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
});

test('the logo leads home and the footer links to the policies', async ({ page }) => {
  await openPublicPage(page, '/contact');
  await page.locator('header a[href="/"]').first().click();
  await expect(page).toHaveURL(/\/$/);

  const footer = page.locator('footer').first();
  await footer.scrollIntoViewIfNeeded();
  for (const path of ['/privacy-policy', '/terms', '/refund-cancellation']) await expect(footer.locator(`a[href="${path}"]`).first()).toBeAttached();
  await footer.locator('a[href="/terms"]').first().click();
  await expect(page).toHaveURL(/\/terms$/);
  await expect(page.locator('h1').first()).toBeVisible();
});

test('Members Login stays hidden', async ({ page }) => {
  await openPublicPage(page, '/');
  await expect(page.locator('a[href*="login"], a[href="/member"], a[href^="/member/"]')).toHaveCount(0);
});
