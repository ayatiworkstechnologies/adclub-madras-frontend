import { unstable_rethrow } from 'next/navigation';
import { BACKEND_API_URL, SESSION_COOKIE } from '@/lib/config/server';
import type { CurrentUser } from '@/types';

/**
 * Asks the backend who a session token belongs to. The token is opaque; nothing
 * in it is trusted here. Any failure, including an unreachable backend, counts
 * as signed out.
 */
export async function verifySession(token: string | undefined): Promise<CurrentUser | null> {
  // Also keeps malformed values out of the forwarded Cookie header.
  if (!token || !/^[\w-]{20,128}$/.test(token)) return null;

  try {
    const res = await fetch(`${BACKEND_API_URL}/auth/me`, {
      headers: { Cookie: `${SESSION_COOKIE}=${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return (await res.json()) as CurrentUser;
    if (res.status !== 401) console.error(`[auth] session check responded ${res.status}`);
  } catch (error) {
    // Next.js signals the end of a prerender by rejecting fetch; that is not a failure.
    unstable_rethrow(error);
    console.error('[auth] session check failed', error);
  }
  return null;
}
