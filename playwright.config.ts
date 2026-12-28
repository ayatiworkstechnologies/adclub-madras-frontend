import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/**
 * Module 1 browser regression suite. It runs against an isolated stack only:
 *   - API on :8010 with the database `<DB_NAME>_e2e` and its own media folder, both made by
 *     `python -m scripts.e2e_environment` in the backend (a copy; development data is never written);
 *   - this website on :3010, built with BACKEND_API_URL pointing at :8010 (see e2e/README.md).
 * Read-only public checks run in six browsers and devices; the admin and CMS checks, which
 * change content, run afterwards in desktop Chromium only, one test at a time (e2e/run.mjs).
 */

const required = ['E2E_PASSWORD', 'E2E_REVALIDATE_SECRET', 'E2E_MEDIA_ROOT'] as const;
for (const name of required) if (!process.env[name]) throw new Error(`Set ${name} before running the browser tests (e2e/README.md).`);

export const WEB = 'http://localhost:3010';
const API = 'http://127.0.0.1:8010';
const backend = path.resolve(__dirname, '../adclub-madras-backend');
const python = path.join(backend, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
const reports = process.env.E2E_REPORT_DIR ?? path.resolve(__dirname, '../qa-reports/playwright');

const PUBLIC = /public\/.*\.spec\.ts/;
const ADMIN = /admin\/.*\.spec\.ts/;

export default defineConfig({
  testDir: './e2e',
  outputDir: path.join(reports, 'artifacts'),
  timeout: 90_000,
  expect: { timeout: 15_000 },
  forbidOnly: true,
  retries: 0,
  workers: 3,
  reporter: [
    ['list'],
    ['junit', { outputFile: path.join(reports, 'junit.xml') }],
    ['html', { outputFolder: path.join(reports, 'html'), open: 'never' }],
    ['json', { outputFile: path.join(reports, 'results.json') }],
  ],
  use: {
    baseURL: WEB,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
  },
  projects: [
    { name: 'setup', testMatch: /support\/auth\.setup\.ts/ },
    { name: 'desktop-chromium', testMatch: PUBLIC, use: { ...devices['Desktop Chrome'] } },
    { name: 'desktop-firefox', testMatch: PUBLIC, use: { ...devices['Desktop Firefox'] } },
    { name: 'desktop-webkit', testMatch: PUBLIC, use: { ...devices['Desktop Safari'] } },
    { name: 'mobile-android', testMatch: PUBLIC, use: { ...devices['Pixel 7'] } },
    { name: 'mobile-iphone', testMatch: PUBLIC, use: { ...devices['iPhone 14'] } },
    { name: 'tablet-ipad', testMatch: PUBLIC, use: { ...devices['iPad Pro 11'] } },
    {
      name: 'admin-chromium',
      testMatch: ADMIN,
      fullyParallel: false,
      // One test at a time: the admin files edit the same content (Site Settings, Gallery), and two
      // saves of one section from parallel workers make the second answer 409.
      workers: 1,
      // Changes content, so e2e/run.mjs runs it after the public projects, in a second pass.
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      name: 'api',
      command: `"${python}" -m uvicorn app.main:app --host 127.0.0.1 --port 8010 --timeout-keep-alive 75`,
      cwd: backend,
      url: `${API}/api/v1/content/homepage`,
      reuseExistingServer: !!process.env.E2E_REUSE_SERVERS,
      timeout: 60_000,
      stdout: 'pipe',
      env: {
        DB_NAME: process.env.E2E_DB_NAME ?? 'adclub_madras_db_e2e',
        MEDIA_ROOT: process.env.E2E_MEDIA_ROOT!,
        APP_ENV: 'development',
        FRONTEND_ORIGIN: WEB,
        FRONTEND_INTERNAL_URL: 'http://127.0.0.1:3010',
        REVALIDATE_SECRET: process.env.E2E_REVALIDATE_SECRET!,
        // Lets Integration Settings store Meta details in the test database. Test-only.
        CREDENTIALS_KEY: 'e2e-only-credentials-key-not-for-any-server-0123',
        // Tests submit enquiries: no email may leave, whatever the backend .env holds. Meta is
        // not connected, and an accidental call goes to a closed local port, never to Meta.
        SMTP_HOST: '',
        SMTP_USERNAME: '',
        SMTP_PASSWORD: '',
        ENQUIRY_NOTIFY_EMAILS: '',
        ENQUIRY_NOTIFY_EMAILS_CONTACT: '',
        ENQUIRY_NOTIFY_EMAILS_PGDA: '',
        ENQUIRY_NOTIFY_EMAILS_JOB: '',
        META_AD_ACCOUNT_ID: '',
        META_ACCESS_TOKEN: '',
        META_APP_ID: '',
        META_APP_SECRET: '',
        META_GRAPH_URL: 'http://127.0.0.1:9',
      },
    },
    {
      name: 'web',
      // Same keep-alive as production (deploy/pm2/ecosystem.config.js): Next's 5s default lets a
      // client reuse a connection the server has just closed (ECONNRESET).
      command: 'node node_modules/next/dist/bin/next start -p 3010 --keepAliveTimeout 75000',
      url: `${WEB}/login`,
      reuseExistingServer: !!process.env.E2E_REUSE_SERVERS,
      timeout: 120_000,
      stdout: 'pipe',
      env: {
        BACKEND_API_URL: `${API}/api/v1`,
        CMS_ENABLED: 'true',
        REVALIDATE_SECRET: process.env.E2E_REVALIDATE_SECRET!,
      },
    },
  ],
});
