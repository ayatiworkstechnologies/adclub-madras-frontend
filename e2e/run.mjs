#!/usr/bin/env node
/**
 * The complete Module 1 browser regression, from a clean copy to reports. See e2e/README.md.
 *
 *   1. copies the development database and media into the isolated `<DB_NAME>_e2e` copy, with the four test accounts
 *      (and, with E2E_DB_APP_PASSWORD, the limited production database account, removed again at the end);
 *   2. starts the API on :8010 against that copy;
 *   3. builds this website with CMS_ENABLED=true against :8010, from an empty .next/cache;
 *   4. starts the website on :3010;
 *   5. pass 1: the read-only public suite in six browsers and devices;
 *   6. pass 2: the admin, CMS, media, enquiry and settings suite (changes the copy) in Chromium;
 *   7. stops both servers and writes summary.json with counts, exit codes and durations.
 *
 * Needs E2E_PASSWORD and E2E_REVALIDATE_SECRET in the environment, and E2E_MEDIA_ROOT: a folder
 * outside the backend's own media folder. The production build in .next is replaced by the
 * test build; run `npm run build` again afterwards.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const frontend = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const backend = path.resolve(frontend, '../adclub-madras-backend');
const reports = path.resolve(process.env.E2E_REPORT_DIR ?? path.join(frontend, '../qa-reports/playwright'));
const logs = path.join(reports, 'logs');
const python = path.join(backend, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
const next = path.join(frontend, 'node_modules/next/dist/bin/next');
const playwright = path.join(frontend, 'node_modules/@playwright/test/cli.js');

for (const name of ['E2E_PASSWORD', 'E2E_REVALIDATE_SECRET', 'E2E_MEDIA_ROOT']) {
  if (!process.env[name]) {
    console.error(`Set ${name} first (e2e/README.md).`);
    process.exit(2);
  }
}
fs.rmSync(reports, { recursive: true, force: true });
fs.mkdirSync(logs, { recursive: true });

const API = 'http://127.0.0.1:8010';
const WEB = 'http://localhost:3010';
const apiEnv = {
  DB_NAME: process.env.E2E_DB_NAME ?? 'adclub_madras_db_e2e',
  MEDIA_ROOT: process.env.E2E_MEDIA_ROOT,
  APP_ENV: 'development',
  FRONTEND_ORIGIN: WEB,
  FRONTEND_INTERNAL_URL: 'http://127.0.0.1:3010',
  REVALIDATE_SECRET: process.env.E2E_REVALIDATE_SECRET,
  // The same test-only values as playwright.config.ts: a fixed key for Meta details, no email
  // whatever the backend .env holds, and no call to Meta.
  CREDENTIALS_KEY: 'e2e-only-credentials-key-not-for-any-server-0123',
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
  // With E2E_DB_APP_PASSWORD the API uses the limited production account (scripts/create_app_user.py).
  ...(process.env.E2E_DB_APP_PASSWORD ? { DB_USER: 'e2e_app', DB_PASSWORD: process.env.E2E_DB_APP_PASSWORD } : {}),
};
const webEnv = { BACKEND_API_URL: `${API}/api/v1`, CMS_ENABLED: 'true', REVALIDATE_SECRET: process.env.E2E_REVALIDATE_SECRET };
const summary = { started_at: new Date().toISOString(), steps: [] };
const servers = [];

function run(name, command, args, { cwd = frontend, env = {}, background = false } = {}) {
  const log = fs.createWriteStream(path.join(logs, `${name}.log`));
  const child = spawn(command, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.pipe(log);
  child.stderr.pipe(log);
  if (!background) {
    child.stdout.on('data', (d) => process.stdout.write(d));
    child.stderr.on('data', (d) => process.stderr.write(d));
  }
  const started = Date.now();
  const done = new Promise((resolve) =>
    child.on('close', (code) => {
      const step = { name, exit_code: code, seconds: Math.round((Date.now() - started) / 100) / 10 };
      if (!background) summary.steps.push(step);
      resolve(step);
    }),
  );
  if (background) servers.push(child);
  return { child, done };
}

async function waitFor(url, seconds) {
  for (let i = 0; i < seconds * 2; i += 1) {
    try {
      if ((await fetch(url)).status < 500) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${url} did not answer within ${seconds}s`);
}

function stopServers() {
  for (const child of servers) {
    if (child.exitCode !== null) continue;
    if (process.platform === 'win32') spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    else child.kill('SIGTERM');
  }
}

async function step(name, command, args, options) {
  const result = await run(name, command, args, options).done;
  if (result.exit_code !== 0) throw new Error(`${name} failed with exit code ${result.exit_code} (logs/${name}.log)`);
}

function counts(file) {
  if (!fs.existsSync(file)) return null;
  const stats = JSON.parse(fs.readFileSync(file, 'utf8')).stats;
  return { passed: stats.expected, failed: stats.unexpected, flaky: stats.flaky, skipped: stats.skipped, seconds: Math.round(stats.duration / 100) / 10 };
}

let exitCode = 1;
try {
  await step('environment', python, ['-m', 'scripts.e2e_environment', '--media', process.env.E2E_MEDIA_ROOT], { cwd: backend });

  // The same uvicorn settings as production (adclub-api in backend deploy/pm2/ecosystem.config.js).
  const uvicorn = ['--host', '127.0.0.1', '--port', '8010', '--timeout-keep-alive', '75', '--proxy-headers', '--forwarded-allow-ips', '127.0.0.1'];
  run('api', python, ['-m', 'uvicorn', 'app.main:app', ...uvicorn], { cwd: backend, env: apiEnv, background: true });
  await waitFor(`${API}/api/v1/content/homepage`, 60);

  // A cache made against other data would put stale pages and missing files in the build.
  fs.rmSync(path.join(frontend, '.next/cache'), { recursive: true, force: true });
  await step('build', process.execPath, [next, 'build'], { env: webEnv });

  // --keepAliveTimeout as in production (deploy/pm2/ecosystem.config.js); Next's 5 s default resets reused connections.
  run('web', process.execPath, [next, 'start', '-p', '3010', '--keepAliveTimeout', '75000'], { env: webEnv, background: true });
  await waitFor(`${WEB}/login`, 120);

  const reuse = { E2E_REUSE_SERVERS: '1' };
  const pass = (name, projects) =>
    run(name, process.execPath, [playwright, 'test', ...projects.flatMap((p) => ['--project', p])], {
      env: { ...reuse, E2E_REPORT_DIR: path.join(reports, name), PLAYWRIGHT_HTML_OPEN: 'never' },
    }).done;

  const publicPass = await pass('public', ['desktop-chromium', 'desktop-firefox', 'desktop-webkit', 'mobile-android', 'mobile-iphone', 'tablet-ipad']);
  const adminPass = await pass('admin', ['setup', 'admin-chromium']);
  summary.public = { exit_code: publicPass.exit_code, ...counts(path.join(reports, 'public/results.json')) };
  summary.admin = { exit_code: adminPass.exit_code, ...counts(path.join(reports, 'admin/results.json')) };
  exitCode = publicPass.exit_code === 0 && adminPass.exit_code === 0 ? 0 : 1;
} catch (error) {
  summary.error = String(error.message ?? error);
  console.error(summary.error);
} finally {
  stopServers();
  if (process.env.E2E_DB_APP_PASSWORD) await run('drop-app-user', python, ['-m', 'scripts.e2e_environment', '--drop-app-user'], { cwd: backend }).done;
  summary.finished_at = new Date().toISOString();
  summary.seconds = Math.round((Date.parse(summary.finished_at) - Date.parse(summary.started_at)) / 1000);
  summary.exit_code = exitCode;
  fs.writeFileSync(path.join(reports, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
  console.log(JSON.stringify(summary, null, 2));
}
process.exit(exitCode);
