import { expect, type Page } from '@playwright/test';

/** Every public page that is always on the website. Event and album pages come from the CMS. */
export const PUBLIC_PAGES = [
  { name: 'Homepage', path: '/' },
  { name: 'About Us', path: '/about' },
  { name: 'PGDA', path: '/pgda/2026-2027' },
  { name: 'Events Calendar', path: '/events' },
  { name: 'Gallery', path: '/gallery' },
  { name: 'Membership', path: '/membership' },
  { name: 'Careers', path: '/careers' },
  { name: 'Press', path: '/press' },
  { name: 'Headline', path: '/headline' },
  { name: 'Contact', path: '/contact' },
  { name: 'Privacy Policy', path: '/privacy-policy' },
  { name: 'Terms', path: '/terms' },
  { name: 'Refund and Cancellation', path: '/refund-cancellation' },
] as const;

/** Console errors and uncaught exceptions, collected from the moment this is called. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`page: ${error.message}`));
  return errors;
}

/**
 * Scrolls to the bottom one screen at a time, waiting for two animation frames after each step,
 * so scroll-triggered reveals and lazy images get their turn. Works on touch devices too.
 */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const frames = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    for (let y = 0; y < document.documentElement.scrollHeight; y += Math.round(innerHeight * 0.6)) {
      window.scrollTo(0, y);
      await frames();
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await frames();
  });
}

/**
 * Images that failed: finished loading without a picture. Lazy images in closed carousels or
 * far off screen may rightly wait, so they are not counted; a failed request also shows up as
 * a console error, which every page test checks.
 */
export async function brokenImages(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.images]
      .filter((image) => image.getClientRects().length > 0 && (image.currentSrc || image.src))
      .filter((image) => image.complete && image.naturalWidth === 0)
      .map((image) => image.currentSrc || image.src),
  );
}

/** Images in view that have not finished loading. */
export async function pendingImagesInView(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.images]
      .filter((image) => {
        const box = image.getBoundingClientRect();
        return box.width > 0 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
      })
      .filter((image) => !image.complete)
      .map((image) => image.currentSrc || image.src),
  );
}

/** Elements wider than the screen, which make the page scroll sideways. */
export async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

/** Animated elements that are still invisible. Each must be revealed once it has been scrolled past. */
export async function hiddenAnimated(page: Page): Promise<number> {
  return page.evaluate(
    () => [...document.querySelectorAll('[data-anim-hide]')].filter((element) => getComputedStyle(element).opacity === '0').length,
  );
}

/** Opens a page and checks what every public page must do. */
export async function openPublicPage(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status(), `${path} status`).toBe(200);
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.locator('h1'), `${path} has one main heading`).toHaveCount(1);
  await expect(page).toHaveTitle(/\S/);
  return response!;
}

/** Records Content Security Policy violations from the next page load on; returns a reader. */
export async function watchViolations(page: Page) {
  await page.addInitScript(() => {
    const found: string[] = [];
    (window as unknown as { __csp: string[] }).__csp = found;
    document.addEventListener('securitypolicyviolation', (e) => found.push(`${e.effectiveDirective} ${e.blockedURI}`));
  });
  return () => page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
}
