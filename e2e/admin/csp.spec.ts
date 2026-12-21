import { expect, test } from '@playwright/test';
import { authFile } from '../support/env';
import { watchViolations } from '../support/public';

/* The admin screens and the preview under the production Content Security Policy (next.config.ts). */
test('the admin screens break no rule of the policy', async ({ browser }) => {
  const page = await (await browser.newContext({ storageState: authFile('super_admin') })).newPage();
  const violations = await watchViolations(page);
  for (const path of ['/admin/dashboard', '/admin/pages/homepage/hero', '/admin/media', '/admin/enquiries', '/admin/users', '/admin/audit-log', '/admin/settings', '/cms-preview/homepage']) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('main').first()).toBeVisible();
    expect(await violations(), path).toEqual([]);
  }
});
