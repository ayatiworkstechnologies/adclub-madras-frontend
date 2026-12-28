# Browser regression tests (Module 1)

Playwright tests for the public website and the admin CMS. They run only against an
isolated copy of the site: they never touch the development database, its media
folder, or production.

## What runs

| Folder | Projects | What it checks |
| --- | --- | --- |
| `e2e/public` | desktop Chromium, Firefox, WebKit; Android (Pixel 7); iPhone 14; iPad Pro 11 | Every public page: published CMS text, images, animations, layout, 404s, navigation, Upcoming Events, SEO, links. It only reads. |
| `e2e/admin` | desktop Chromium, one test at a time | Login and permissions, the CMS workflow, the media library, enquiries and careers, settings. It changes the copy and puts content back afterwards. |

Responsive widths from 320 px to 2550 px run in desktop Chromium (`public/responsive.spec.ts`).

## The isolated stack

| Part | Address | Data |
| --- | --- | --- |
| API | `127.0.0.1:8010` | database `<DB_NAME>_e2e`, media in `E2E_MEDIA_ROOT` |
| Website | `localhost:3010` | a production build (`CMS_ENABLED=true`) pointed at :8010 |

`python -m scripts.e2e_environment --media <folder>` (in the backend) copies the development
database and media into that copy, then adds four test accounts with the password in
`E2E_PASSWORD`:

- `e2e-super-admin@example.com`
- `e2e-admin@example.com`
- `e2e-publisher@example.com`
- `e2e-editor@example.com`

It only reads the development database.

The test API never sends email and never calls Meta, whatever the backend `.env` holds: `playwright.config.ts` and `e2e/run.mjs` start it with the mail server and recipient lists empty, Meta not connected, and a fixed test-only `CREDENTIALS_KEY`.

## Running everything

Set these first. Never commit them.

- `E2E_PASSWORD`: at least 12 characters.
- `E2E_REVALIDATE_SECRET`: any long random string.
- `E2E_MEDIA_ROOT`: a folder outside the backend's media folder.
- `E2E_DB_APP_PASSWORD` (optional, recommended): at least 16 characters. The API then runs as the limited production database account `e2e_app` (`scripts/create_app_user.py`), which is removed after the run.

Then run:

```bash
npm run test:e2e
```

This runs [`e2e/run.mjs`](run.mjs), which:

1. Makes a fresh copy of the data.
2. Starts the API.
3. Builds the site from an empty `.next/cache`.
4. Starts the site.
5. Runs the public suite (pass 1), then the admin suite (pass 2).
6. Stops both servers.

The reports go to `../qa-reports/playwright/`:

- `public/` and `admin/`: `junit.xml`, `results.json`, the HTML report in `html/`, and the screenshots, traces and videos of failures in `artifacts/`.
- `logs/`: the log of every step and server.
- `summary.json`: counts, exit codes and durations.

The test build replaces `.next`. Run `npm run build` afterwards before using `next start` for anything else.

## Running part of it

Start the two servers yourself, as `run.mjs` does. Then run, for example:

```bash
E2E_REUSE_SERVERS=1 npx playwright test --project=desktop-chromium
E2E_REUSE_SERVERS=1 npx playwright test --project=setup --project=admin-chromium e2e/admin/cms.spec.ts
```

The admin tests submit forms and log in many times. The API limits both per hour, so make a
fresh copy before repeating the admin suite.

## Notes

- **Stale build cache.** A cache made against other data makes event pages answer 404 and
  points images at files that do not exist. Build with an empty `.next/cache`, or one made
  against the same API.
- **Keep-alive timeout.** The API runs with a keep-alive timeout longer than the website's
  proxy. Otherwise the proxy can reuse a connection that the API has just closed
  (`ECONNRESET`). Production needs the same: set uvicorn's `--timeout-keep-alive` longer than
  whatever sits in front of it.
- **Covered by pytest instead.** Expired sessions and the last Super Admin rule cannot be
  reached through the interface. The backend suite covers them (`tests/test_auth.py`,
  `tests/test_users.py`).
