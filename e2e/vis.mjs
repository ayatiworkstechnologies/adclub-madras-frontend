import { chromium } from '@playwright/test';
const [out, ...raw] = process.argv.slice(2);
const paths = raw.map((p) => (p === 'home' ? '/' : '/' + p));
await import('node:fs').then((fs) => fs.mkdirSync(out, { recursive: true }));
const b = await chromium.launch();
for (const width of [1440, 375]) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  for (const path of paths) {
    await p.goto('http://localhost:3010' + path, { waitUntil: 'networkidle' });
    const el = path === '/' ? p.locator('#upcoming-events') : p.locator('section[aria-labelledby="page-banner-title"]');
    await el.scrollIntoViewIfNeeded();
    for (let i = 0; i < 60 && !(await el.locator('img').evaluateAll((all) => all.every((im) => im.complete && im.naturalWidth > 0))); i++) await p.waitForTimeout(250);
    await el.screenshot({ path: `${out}/${path.replace(/\W+/g, '_') || 'home'}-${width}.png`, animations: 'disabled' });
  }
  await ctx.close();
}
await b.close();
