import { expect, test, type Page } from '@playwright/test';
import { adminApi, cms, json, publicApi } from '../support/api';
import { authFile, marker } from '../support/env';
import { drawImage } from '../support/files';
import { scrollThrough } from '../support/public';

/*
 * The website's three forms and what the CMS does with them. Each submission uses its own
 * name, email and mobile number, because the API accepts only a few a day from one person.
 */
test.describe.configure({ mode: 'serial' });

const stamp = marker('enquiry').split(' ').pop()!;
let sequence = 0;
const person = (form: string) => {
  sequence += 1;
  return {
    name: `E2E ${form} ${stamp}`,
    email: `e2e-${form.toLowerCase().replace(/\W+/g, '')}-${stamp}-${sequence}@example.com`,
    mobile: `9${String(Date.now() + sequence).slice(-9)}`,
  };
};

interface Enquiry {
  id: number;
  source: string;
  status: string;
  name: string;
  email: string;
  job: { state: string; key: string | null } | null;
}

async function findEnquiry(email: string, status = ''): Promise<Enquiry> {
  const api = await adminApi('admin');
  const page = await json<{ items: Enquiry[] }>(await api.get(`/api/v1/admin/enquiries?search=${encodeURIComponent(email)}${status ? `&status=${status}` : ''}`));
  expect(page.items, `one enquiry from ${email}`).toHaveLength(1);
  return page.items[0];
}

/**
 * The spam check refuses forms sent within two seconds of opening, as a person never is.
 * `opened` is the page's clock once the form is in use; this waits on that clock, not a fixed sleep.
 */
const pageClock = (page: Page) => page.evaluate(() => performance.now());
async function afterTwoSeconds(page: Page, opened: number) {
  await expect.poll(() => pageClock(page), { intervals: [250] }).toBeGreaterThan(opened + 2500);
}

const submitted = (page: Page, form: string) =>
  page.waitForResponse((r) => r.url().endsWith(`/api/v1/enquiries/${form}`) && r.request().method() === 'POST');

test('the contact form checks its fields, then sends an enquiry the admin sees as new', async ({ page }) => {
  const who = person('Contact');
  await page.goto('/contact');
  const form = page.locator('form').filter({ has: page.locator('textarea[name="message"]') });
  const sent: string[] = [];
  page.on('request', (r) => r.url().includes('/api/v1/enquiries/') && sent.push(r.url()));

  await form.locator('button[type="submit"]').click();
  await expect(form.locator('input[name="name"]')).toHaveAttribute('aria-invalid', 'true');
  await expect(form.locator('input[name="email"]')).toHaveAttribute('aria-invalid', 'true');
  expect(sent, 'nothing is sent while fields are missing').toEqual([]);

  await form.locator('input[name="name"]').fill(who.name);
  const opened = await pageClock(page);
  await form.locator('input[name="company"]').fill('E2E Test Agency');
  await form.locator('input[name="email"]').fill(who.email);
  await form.locator('input[name="phone"]').fill(who.mobile);
  await form.locator('textarea[name="message"]').fill(`Regression test message ${stamp}.`);
  await afterTwoSeconds(page, opened);
  const [response] = await Promise.all([submitted(page, 'contact'), form.locator('button[type="submit"]').click()]);
  expect(response.status()).toBe(201);
  await expect(form.getByRole('status')).toHaveText(/\S/);

  const enquiry = await findEnquiry(who.email);
  expect(enquiry).toMatchObject({ source: 'contact', status: 'new', name: who.name });
});

test('the PGDA form sends an enquiry', async ({ page }) => {
  const who = person('PGDA');
  await page.goto('/pgda/2026-2027');
  const form = page.locator('form').filter({ has: page.locator('select[name="profile"]') });
  await form.scrollIntoViewIfNeeded();
  await form.locator('input[name="name"]').fill(who.name);
  const opened = await pageClock(page);
  await form.locator('input[name="mobile"]').fill(who.mobile);
  await form.locator('input[name="email"]').fill(who.email);
  const profile = await form.locator('select[name="profile"] option:not([disabled])').evaluateAll((o) => (o as HTMLOptionElement[]).map((x) => x.value).filter(Boolean));
  await form.locator('select[name="profile"]').selectOption(profile[0]);
  await afterTwoSeconds(page, opened);
  const [response] = await Promise.all([submitted(page, 'pgda'), form.locator('button[type="submit"]').click()]);
  expect(response.status()).toBe(201);
  await expect(page.locator('form[aria-labelledby="pgda-form-title"]').getByRole('status')).toContainText('Thank you.');

  expect(await findEnquiry(who.email)).toMatchObject({ source: 'pgda', status: 'new' });
  // A direct visit: the lead has no campaign, and the CMS calls it Direct / Unattributed.
  const lead = await findLead(who.email);
  expect(lead).toMatchObject({ lead_status: 'new', campaign: { source: '', medium: '', campaign: '', content: '', term: '' } });
});

interface Lead {
  id: number;
  name: string;
  lead_status: string;
  campaign: Record<'source' | 'medium' | 'campaign' | 'content' | 'term', string>;
}

async function findLead(email: string): Promise<Lead> {
  const api = await adminApi('admin');
  const page = await json<{ items: Lead[] }>(await api.get(`/api/v1/admin/pgda/leads?search=${encodeURIComponent(email)}`));
  expect(page.items, `one lead from ${email}`).toHaveLength(1);
  return page.items[0];
}

test('a PGDA enquiry is credited to the campaign link the visitor arrived by', async ({ page }) => {
  const who = person('Campaign');
  const campaign = `e2e-${stamp}`;
  // The campaign link opens the home page; the visitor reaches PGDA through the site.
  await page.goto(`/?utm_source=e2e-source&utm_medium=cpc&utm_campaign=${campaign}&utm_content=banner&utm_term=pgda%20course`);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('adclub:campaign'))).toContain(campaign);
  await page.goto('/pgda/2026-2027');
  const form = page.locator('form').filter({ has: page.locator('select[name="profile"]') });
  await form.scrollIntoViewIfNeeded();
  await form.locator('input[name="name"]').fill(who.name);
  const opened = await pageClock(page);
  await form.locator('input[name="mobile"]').fill(who.mobile);
  await form.locator('input[name="email"]').fill(who.email);
  const profile = await form.locator('select[name="profile"] option:not([disabled])').evaluateAll((o) => (o as HTMLOptionElement[]).map((x) => x.value).filter(Boolean));
  await form.locator('select[name="profile"]').selectOption(profile[0]);
  await afterTwoSeconds(page, opened);
  const [response] = await Promise.all([submitted(page, 'pgda'), form.locator('button[type="submit"]').click()]);
  expect(response.status()).toBe(201);
  // Credited once: the next enquiry from this browser starts unattributed.
  expect(await page.evaluate(() => localStorage.getItem('adclub:campaign'))).toBeNull();

  const lead = await findLead(who.email);
  expect(lead.campaign).toEqual({ source: 'e2e-source', medium: 'cpc', campaign, content: 'banner', term: 'pgda course' });

  // The CMS: the lead is listed under its campaign, and the report counts it.
  const admin = await (await page.context().browser()!.newContext({ storageState: authFile('admin') })).newPage();
  await admin.goto('/admin/pgda/leads');
  await admin.getByLabel('Campaign', { exact: true }).selectOption(campaign);
  await expect(admin.getByRole('button', { name: who.name })).toBeVisible();
  await admin.goto('/admin/pgda/reports');
  await admin.getByLabel('Campaign', { exact: true }).selectOption(campaign);
  await expect(admin.getByRole('region', { name: 'Summary' })).toContainText(/Total leads\s*1(?!\d)/);
  await admin.context().close();
});

test('robots are kept but marked as spam: a filled hidden field, or a form sent too fast', async () => {
  const site = await publicApi();
  const trap = person('Spam trap');
  const fast = person('Spam fast');
  const form = (who: typeof trap) => ({ name: who.name, email: who.email, phone: who.mobile, company: '', message: 'Buy cheap followers now', seconds: 30 });
  expect((await site.post('/api/v1/enquiries/contact', { data: { ...form(trap), website: 'http://spam.example' } })).status()).toBe(201);
  expect((await site.post('/api/v1/enquiries/contact', { data: { ...form(fast), seconds: 0.4 } })).status()).toBe(201);
  expect((await findEnquiry(trap.email, 'spam')).status).toBe('spam');
  expect((await findEnquiry(fast.email, 'spam')).status).toBe('spam');

  const invalid = await site.post('/api/v1/enquiries/contact', { data: { name: '', email: 'not-an-email', phone: '', message: '', seconds: 30 } });
  expect(invalid.status()).toBe(422);
});

test('enquiry management: the inbox lists, filters and updates; publishers read but do not change', async ({ browser }) => {
  const who = person('Managed');
  const site = await publicApi();
  expect((await site.post('/api/v1/enquiries/contact', { data: { name: who.name, company: '', email: who.email, phone: who.mobile, message: 'Please call me.', seconds: 30 } })).status()).toBe(201);
  const enquiry = await findEnquiry(who.email);

  const publisher = await adminApi('publisher');
  expect((await publisher.get('/api/v1/admin/enquiries')).status()).toBe(200);
  expect((await publisher.patch(`/api/v1/admin/enquiries/${enquiry.id}`, { data: { status: 'contacted', note: '' } })).status()).toBe(403);
  expect((await (await adminApi('editor')).get('/api/v1/admin/enquiries')).status()).toBe(403);

  const admin = await adminApi('admin');
  const updated = await json(await admin.patch(`/api/v1/admin/enquiries/${enquiry.id}`, { data: { status: 'contacted', note: `Called ${stamp}` } }));
  expect(updated).toMatchObject({ status: 'contacted', note: `Called ${stamp}`, handled_by: 'E2E Admin' });

  const page = await (await browser.newContext({ storageState: authFile('admin') })).newPage();
  await page.goto('/admin/enquiries');
  await page.getByLabel('Status').selectOption({ label: 'Contacted' });
  await expect(page.getByText(who.name).first()).toBeVisible();
  await page.getByLabel('Status').selectOption({ label: 'Spam' });
  await expect(page.getByText(`E2E Spam trap ${stamp}`).first()).toBeVisible();
  await expect(page.getByText(who.name)).toHaveCount(0);
});

async function postJob(page: Page, title: string) {
  const who = person('Job');
  await page.goto('/careers');
  const form = page.locator('form').filter({ has: page.locator('input[name="job_title"]') });
  await form.scrollIntoViewIfNeeded();
  await form.locator('input[name="email"]').fill(who.email);
  const opened = await pageClock(page);
  await form.locator('input[name="job_title"]').fill(title);
  await form.locator('input[name="location"]').fill('Chennai');
  await form.locator('input[name="phoneNo"]').fill(who.mobile);
  await form.locator('input[name="application_email"]').fill(`jobs-${stamp}@example.com`);
  await form.locator('input[name="company_name"]').fill('E2E Test Agency');
  await form.locator('select[name="job_type"]').selectOption('Full Time');
  await form.locator('textarea[name="description"]').fill(`A regression test opening (${stamp}).`);
  const logo = await drawImage(page, 'image/png', `logo ${title}`);
  await form.locator('input[name="logo"]').setInputFiles(logo);
  await afterTwoSeconds(page, opened);
  const [response] = await Promise.all([submitted(page, 'job'), form.locator('button[type="submit"]').click()]);
  expect(response.status()).toBe(201);
  await expect(form.getByRole('status')).toHaveText(/\S/);
  return findEnquiry(who.email);
}

test('a submitted job becomes a draft listing, stays private until approved, and members-only listings stay private', async ({ page }) => {
  const title = marker('Job');
  const job = await postJob(page, title);
  expect(job.job?.state).toBe('waiting');

  expect((await (await adminApi('editor')).post(`/api/v1/admin/enquiries/${job.id}/job`)).status()).toBe(403);
  const publisher = await adminApi('publisher');
  const draft = await json<{ key: string }>(await publisher.post(`/api/v1/admin/enquiries/${job.id}/job`), 201);
  expect((await findEnquiry(job.email)).job).toMatchObject({ state: 'draft', key: draft.key });

  const site = await publicApi();
  const listed = async () => JSON.stringify((await cms.published(site, 'careers')).collections).includes(title);
  expect(await listed(), 'a draft listing is private').toBe(false);

  const record = await cms.section(publisher, 'careers', draft.key);
  expect(record.data.members_only).toBe(false);
  const live = await cms.publish(publisher, 'careers', draft.key, record.version);
  expect(await listed()).toBe(true);
  await expect.poll(async () => (await page.goto('/careers'), (await page.content()).includes(title)), { timeout: 45_000 }).toBe(true);
  await scrollThrough(page); // the listings are revealed as they scroll into view
  await expect(page.getByText(title).filter({ visible: true }).first()).toBeVisible();
  expect((await findEnquiry(job.email)).job?.state).toBe('published');

  // Members only: published, yet not on the public website.
  const members = await cms.save(publisher, 'careers', draft.key, live.version, { ...record.data, members_only: true });
  const membersLive = await cms.publish(publisher, 'careers', draft.key, members.version);
  expect(await listed(), 'a members-only listing is private').toBe(false);
  await expect.poll(async () => (await page.goto('/careers'), (await page.content()).includes(title)), { timeout: 45_000 }).toBe(false);

  await cms.unpublish(publisher, 'careers', draft.key, membersLive.version);
});

test('a publisher can reject a submitted job', async ({ page }) => {
  const job = await postJob(page, marker('Rejected job'));
  const publisher = await adminApi('publisher');
  const rejected = await json(await publisher.post(`/api/v1/admin/enquiries/${job.id}/job/reject`));
  expect(rejected.job.state).toBe('rejected');
  expect((await findEnquiry(job.email)).job?.state).toBe('rejected');
  expect((await publisher.post(`/api/v1/admin/enquiries/${job.id}/job/reject`)).status(), 'rejected only once').toBe(409);
});
