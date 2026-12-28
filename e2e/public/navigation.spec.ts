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

// The owner asked for a Member Login button on 23 Dec 2026. It leads to the sign-in page; nothing
// links into the member area itself, which is a later module.
test('Member Login leads to the sign-in page, and nothing links to the member area', async ({ page }) => {
  await openPublicPage(page, '/');
  await expect(page.locator('a[href="/member"], a[href^="/member/"]')).toHaveCount(0);
  const header = page.getByRole('banner');
  const button = header.getByRole('link', { name: 'Member Login' });
  // The top bar shows it from 640 px (`sm`), once the header's entrance has run.
  if (page.viewportSize()!.width >= 640) {
    await button.click();
  } else {
    // Narrower than 640 px there is no room in the top bar: it is in the menu.
    await header.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('dialog', { name: 'Site menu' }).getByRole('link', { name: 'Member Login' }).click();
  }
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/log in/i);
});

test('the footer links to the club on LinkedIn and Instagram', async ({ page }) => {
  await openPublicPage(page, '/');
  const social = page.getByRole('list', { name: 'Social media' });
  await expect(social.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', 'https://in.linkedin.com/company/advertising-club-madras');
  await expect(social.getByRole('link', { name: /Instagram/ })).toHaveAttribute('href', 'https://www.instagram.com/advertising_club_madras/');
});
