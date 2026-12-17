/** Server-only settings. Do not import from client components. */

const trimSlash = (url: string) => url.replace(/\/+$/, '');

/** Backend base URL including the version prefix. The only place it is configured. */
export const BACKEND_API_URL = trimSlash(process.env.BACKEND_API_URL || 'http://127.0.0.1:8000/api/v1');

/**
 * Turns on CMS content for pages that have a service; without it they use the local data.
 * Import the homepage into the CMS first (`scripts/import_homepage.py` in the backend):
 * sections that are not published there are not shown.
 */
export const CMS_API_URL = process.env.CMS_ENABLED === 'true' ? BACKEND_API_URL : undefined;

/** Must match the backend's SESSION_COOKIE_NAME. */
export const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME || 'adclub_session';
