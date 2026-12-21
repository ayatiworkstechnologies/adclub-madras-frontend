import { expect, test } from '@playwright/test';
import { PUBLIC_PAGES, horizontalOverflow, watchErrors } from '../support/public';

/** Widths from the smallest phone to wide desktop (DESIGN_RULES.md), beyond the device projects. */
const WIDTHS = [320, 360, 375, 414, 480, 600, 768, 1024, 1280, 1440, 1920, 2550];

test.beforeEach(() => test.skip(test.info().project.name !== 'desktop-chromium', 'Widths are set by hand; the device projects cover the other engines'));

for (const width of WIDTHS) {
  test(`no sideways scrolling at ${width}px`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width, height: 900 });
    const problems: string[] = [];
    for (const { path } of PUBLIC_PAGES) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page.locator('header').first()).toBeVisible();
      const overflow = await horizontalOverflow(page);
      if (overflow > 0) problems.push(`${path}: ${overflow}px`);
    }
    expect(problems).toEqual([]);
    expect(errors).toEqual([]);
  });
}
