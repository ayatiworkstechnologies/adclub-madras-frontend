import path from 'node:path';

/** The isolated test stack (playwright.config.ts). Never the development or production site. */
export const WEB = 'http://localhost:3010';
export const PASSWORD = process.env.E2E_PASSWORD ?? '';
export const SESSION_COOKIE = 'adclub_session';

export const ROLES = ['super_admin', 'admin', 'publisher', 'editor'] as const;
export type Role = (typeof ROLES)[number];

/** Accounts made by `python -m scripts.e2e_environment` in the backend. */
export const accountEmail = (role: Role) => `e2e-${role.replace('_', '-')}@example.com`;
export const authFile = (role: Role) => path.join(__dirname, '..', '.auth', `${role}.json`);

/** A short marker that makes the test's own content easy to find, and unique per run. */
export const marker = (label: string) => `E2E ${label} ${Date.now().toString(36)}`;

/** A marker short enough for fields with tight limits (one line of 14 characters or more). */
export const shortMarker = () => `E2E ${Date.now().toString(36).slice(-6)}`;
