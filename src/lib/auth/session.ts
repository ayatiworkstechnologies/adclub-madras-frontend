import { cookies } from 'next/headers';
import type { Role } from '@/types';

export const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME ?? 'adclub_session';

/**
 * TODO(Week 1/5): replace with real session verification against the backend.
 * The placeholder cookie value is the role name and is for local development only.
 */
export async function getSessionRole(): Promise<Role | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return (value as Role | undefined) ?? null;
}
