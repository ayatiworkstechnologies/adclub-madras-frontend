import { expect, test as setup } from '@playwright/test';
import { ROLES, WEB, PASSWORD, accountEmail, authFile } from './env';

/** One signed-in browser state per role, made through the website's own API address. */
for (const role of ROLES) {
  setup(`sign in as ${role}`, async ({ request }) => {
    const response = await request.post('/api/v1/auth/login', {
      headers: { Origin: WEB },
      data: { email: accountEmail(role), password: PASSWORD },
    });
    expect(response.status(), await response.text()).toBe(200);
    await request.storageState({ path: authFile(role) });
  });
}
