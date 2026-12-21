import { expect, test } from '@playwright/test';
import { PUBLIC_PAGES, scrollThrough, watchViolations } from '../support/public';

/*
 * The Content Security Policy that the production build sends (next.config.ts). Every page is
 * opened and scrolled with a listener for violations, so anything the policy would block (a
 * script, image, font, frame or request) fails here before it reaches the live site.
 */

test('the production build sends a strict Content Security Policy', async ({ request }) => {
  const policy = (await request.get('/')).headers()['content-security-policy'];
  expect(policy, 'Content-Security-Policy header').toBeTruthy();
  for (const rule of ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'"]) {
    expect(policy).toContain(rule);
  }
  expect(policy).not.toContain('unsafe-eval');
});

for (const { name, path } of PUBLIC_PAGES) {
  test(`${name} breaks no rule of the policy`, async ({ page }) => {
    const violations = await watchViolations(page);
    await page.goto(path);
    await scrollThrough(page);
    await expect.poll(violations, { message: 'policy violations' }).toEqual([]);
  });
}
