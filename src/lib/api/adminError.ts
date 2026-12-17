import { ApiRequestError } from './client';

/** What to tell the user. The API's own message is used only where it was written for them. */
export function adminErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiRequestError)) return fallback;
  if (error.status === 401) return 'Your session has ended. Log in again in another tab, then retry.';
  if (error.status === 403) return 'Your role does not allow this.';
  if (error.status === 404 || error.status === 409) return error.message;
  return fallback;
}
