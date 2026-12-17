import { cookies } from 'next/headers';
import { redirect, unstable_rethrow } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/session';
import { BACKEND_API_URL, SESSION_COOKIE } from '@/lib/config/server';

export type AdminResult<T> = { ok: true; data: T } | { ok: false; reason: 'forbidden' | 'missing' | 'unavailable' };

/**
 * Reads an admin endpoint from a server component, as the signed-in user.
 * Failures come back as values, so one panel can fail without taking the page down.
 */
export async function adminGet<T>(path: string): Promise<AdminResult<T>> {
  await requireAdmin();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  let status: number;
  try {
    const res = await fetch(`${BACKEND_API_URL}/admin${path}`, {
      headers: { Cookie: `${SESSION_COOKIE}=${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) return { ok: true, data: (await res.json()) as T };
    status = res.status;
  } catch (error) {
    unstable_rethrow(error);
    console.error(`[admin] GET ${path} failed`, error);
    return { ok: false, reason: 'unavailable' };
  }

  // The session ended between the page check and this call.
  if (status === 401) redirect('/login?next=/admin/dashboard');
  if (status === 403) return { ok: false, reason: 'forbidden' };
  if (status === 404) return { ok: false, reason: 'missing' };
  console.error(`[admin] GET ${path} responded ${status}`);
  return { ok: false, reason: 'unavailable' };
}
