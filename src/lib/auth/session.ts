import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_ACCESS, MEMBER_ACCESS } from '@/lib/auth/permissions';
import { verifySession } from '@/lib/auth/verify';
import { SESSION_COOKIE } from '@/lib/config/server';
import type { CurrentUser } from '@/types';

/** The signed-in user, verified by the backend once per render. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> =>
  verifySession((await cookies()).get(SESSION_COOKIE)?.value),
);

async function requirePortal(permission: string, home: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user?.permissions.includes(permission)) redirect(`/login?next=${home}`);
  return user;
}

/** Call in every admin layout and page. The API enforces the same rules itself. */
export const requireAdmin = () => requirePortal(ADMIN_ACCESS, '/admin/dashboard');
export const requireMember = () => requirePortal(MEMBER_ACCESS, '/member/dashboard');
