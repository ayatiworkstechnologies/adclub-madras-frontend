import { expect, test, type Browser, type Page } from '@playwright/test';
import { adminApi, json, publicApi } from '../support/api';
import { PASSWORD, ROLES, SESSION_COOKIE, WEB, accountEmail, authFile, marker, type Role } from '../support/env';

test.describe.configure({ mode: 'serial' });

async function logIn(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in' }).click();
}

async function freshPage(browser: Browser) {
  const context = await browser.newContext();
  return context.newPage();
}

test('a wrong password is refused with a general message, then the right one opens the dashboard', async ({ browser }) => {
  const page = await freshPage(browser);
  await logIn(page, accountEmail('publisher'), 'not-the-right-password');
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toContainText('Invalid email or password');
  await expect(page).toHaveURL(/\/login/);

  await logIn(page, 'nobody-e2e@example.com', 'not-the-right-password');
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toContainText('Invalid email or password'); // the same, so accounts cannot be guessed

  await logIn(page, accountEmail('publisher'), PASSWORD);
  await expect(page).toHaveURL(/\/admin\/dashboard/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('logging out ends the session in this browser', async ({ browser }) => {
  const page = await freshPage(browser);
  await logIn(page, accountEmail('editor'), PASSWORD);
  await expect(page).toHaveURL(/\/admin\/dashboard/);
  // The menu opens once the page is interactive; retried until it does.
  const logOut = page.getByRole('button', { name: 'Log out' });
  await expect(async () => {
    await page.getByRole('button', { name: /Account menu/ }).click();
    await expect(logOut).toBeVisible({ timeout: 2_000 });
  }).toPass();
  await logOut.click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto('/admin/dashboard');
  await expect(page).toHaveURL(/\/login\?next=%2Fadmin%2Fdashboard/);
  expect((await page.request.get('/api/v1/auth/me')).status()).toBe(401);
});

test('signed-out visitors are sent to the login page and the admin API refuses them', async ({ browser }) => {
  const page = await freshPage(browser);
  for (const path of ['/admin/dashboard', '/admin/media', '/admin/users', '/admin/pages/homepage/hero', '/admin/enquiries', '/admin/settings', '/cms-preview/homepage']) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/login\?next=/);
  }
  const api = await publicApi();
  for (const path of ['/api/v1/admin/media', '/api/v1/admin/users', '/api/v1/admin/enquiries', '/api/v1/admin/content/pages', '/api/v1/admin/dashboard/summary']) {
    expect((await api.get(path)).status(), path).toBe(401);
  }
});

test('a forged session cookie is refused', async ({ browser }) => {
  const context = await browser.newContext();
  await context.addCookies([{ name: SESSION_COOKIE, value: 'forged-' + 'x'.repeat(40), url: WEB }]);
  const page = await context.newPage();
  await page.goto('/admin/dashboard');
  await expect(page).toHaveURL(/\/login/);
  expect((await page.request.get('/api/v1/admin/dashboard/summary')).status()).toBe(401);
});

test('a request from another site is refused even with a valid session', async () => {
  const api = await adminApi('super_admin');
  const response = await api.post('/api/v1/admin/media', { headers: { Origin: 'https://evil.example' }, multipart: {} });
  expect(response.status()).toBe(403);
});

/** What each role sees in the sidebar (src/lib/admin/modules.ts and the role permissions). */
const SIDEBAR: Record<Role, { shown: string[]; hidden: string[] }> = {
  super_admin: { shown: ['PGDA Content', 'PGDA Leads', 'PGDA Reports', 'Meta Ads Dashboard', 'Campaigns', 'Campaign Reports', 'Integration Settings', 'Enquiries', 'Media Library', 'Users & Roles', 'Site Settings', 'Audit Logs'], hidden: [] },
  admin: { shown: ['PGDA Content', 'PGDA Leads', 'PGDA Reports', 'Meta Ads Dashboard', 'Campaigns', 'Campaign Reports', 'Integration Settings', 'Enquiries', 'Media Library', 'Users & Roles', 'Site Settings', 'Audit Logs'], hidden: [] },
  publisher: { shown: ['PGDA Content', 'PGDA Leads', 'PGDA Reports', 'Meta Ads Dashboard', 'Campaigns', 'Campaign Reports', 'Enquiries', 'Media Library', 'Site Settings'], hidden: ['Integration Settings', 'Users & Roles', 'Audit Logs'] },
  editor: { shown: ['PGDA Content', 'Media Library', 'Site Settings'], hidden: ['PGDA Leads', 'PGDA Reports', 'Meta Ads Dashboard', 'Campaigns', 'Campaign Reports', 'Integration Settings', 'Enquiries', 'Users & Roles', 'Audit Logs'] },
};

for (const role of ROLES) {
  test(`${role} sees only what the role allows`, async ({ browser }) => {
    const context = await browser.newContext({ storageState: authFile(role) });
    const page = await context.newPage();
    await page.goto('/admin/dashboard');
    const nav = page.getByRole('navigation', { name: 'Admin' });
    await expect(nav.getByRole('link', { name: 'Homepage' })).toBeVisible();
    for (const label of SIDEBAR[role].shown) await expect(nav.getByRole('link', { name: label }), label).toBeVisible();
    for (const label of SIDEBAR[role].hidden) await expect(nav.getByRole('link', { name: label }), label).toHaveCount(0);

    // Typing the address of a hidden screen does not open it.
    if (SIDEBAR[role].hidden.includes('Users & Roles')) {
      await page.goto('/admin/users');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(/page not found/i);
    }
  });
}

test('the API enforces the same rules as the screens', async () => {
  const editor = await adminApi('editor');
  const publisher = await adminApi('publisher');
  const admin = await adminApi('admin');
  expect((await editor.get('/api/v1/admin/enquiries')).status()).toBe(403);
  expect((await editor.get('/api/v1/admin/users')).status()).toBe(403);
  expect((await editor.post('/api/v1/admin/content/pages/homepage/sections/hero/publish', { data: { version: 1 } })).status()).toBe(403);
  expect((await publisher.get('/api/v1/admin/users')).status()).toBe(403);
  expect((await publisher.get('/api/v1/admin/audit-logs')).status()).toBe(403);
  expect((await admin.get('/api/v1/admin/users')).status()).toBe(200);
  // An Admin cannot make anyone a Super Admin, or change a Super Admin.
  const created = await admin.post('/api/v1/admin/users', { data: { full_name: 'E2E Escalation', email: `${Date.now()}-escalate@example.com`, role: 'super_admin' } });
  expect(created.status()).toBe(403);
});

test('a new account opens only with its one-time password link, and deactivation shuts it out', async ({ browser }) => {
  const email = `e2e-${Date.now()}@example.com`;
  const page = await freshPage(browser);
  const owner = await browser.newContext({ storageState: authFile('super_admin') });
  const admin = await owner.newPage();

  // Add the account on the Users & Roles screen.
  await admin.goto('/admin/users');
  await admin.getByRole('button', { name: 'Add administrator' }).click();
  const dialog = admin.getByRole('dialog', { name: 'Add administrator' });
  await dialog.getByLabel('Full name').fill(marker('Account'));
  await dialog.getByLabel('Email').fill(email);
  await dialog.getByLabel('Role').selectOption({ label: 'Editor' });
  await dialog.getByRole('button', { name: 'Add administrator' }).click();
  const link = await admin.getByRole('textbox', { name: 'Link' }).inputValue();
  expect(link).toMatch(new RegExp(`^${WEB}/set-password#[\\w-]{20,}$`));

  // Nobody knows its password yet.
  await logIn(page, email, PASSWORD);
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toContainText('Invalid email or password');

  // The owner sets one with the link, which then stops working.
  await page.goto(link);
  await page.getByLabel('New password', { exact: true }).fill(PASSWORD);
  await page.getByLabel('New password again').fill(PASSWORD);
  await page.getByRole('button', { name: 'Save password' }).click();
  await expect(page.getByRole('button', { name: 'Save password' })).toBeHidden();
  const reuse = await (await publicApi()).post('/api/v1/auth/set-password', { data: { token: link.split('#')[1], password: PASSWORD } });
  expect(reuse.status()).toBe(400);

  await logIn(page, email, PASSWORD);
  await expect(page).toHaveURL(/\/admin\/dashboard/);

  // Deactivated: the open session ends and the password no longer works.
  const api = await adminApi('super_admin');
  const users: { items: { id: number; email: string }[] } = await json(await api.get(`/api/v1/admin/users?search=${encodeURIComponent(email)}`));
  const id = users.items.find((u) => u.email === email)!.id;
  await json(await api.patch(`/api/v1/admin/users/${id}`, { data: { is_active: false } }));
  await page.goto('/admin/dashboard');
  await expect(page).toHaveURL(/\/login/);
  await logIn(page, email, PASSWORD);
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toContainText('Invalid email or password');

  // Activated again, it opens.
  await json(await api.patch(`/api/v1/admin/users/${id}`, { data: { is_active: true } }));
  await logIn(page, email, PASSWORD);
  await expect(page).toHaveURL(/\/admin\/dashboard/);

  // "Log out everywhere" ends every session of that account at once.
  expect((await api.post(`/api/v1/admin/users/${id}/end-sessions`)).status()).toBeLessThan(300);
  await page.goto('/admin/dashboard');
  await expect(page).toHaveURL(/\/login/);
});

test('nobody can change their own role or deactivate themselves', async () => {
  const api = await adminApi('super_admin');
  const { id } = await json<{ id: number }>(await api.get('/api/v1/auth/me'));
  const response = await api.patch(`/api/v1/admin/users/${id}`, { data: { is_active: false } });
  expect(response.status()).toBe(409);
  expect(await response.text()).toContain('You cannot change your own role or deactivate yourself.');
  const role = await api.patch(`/api/v1/admin/users/${id}`, { data: { role: 'editor' } });
  expect(role.status()).toBe(409);
});
