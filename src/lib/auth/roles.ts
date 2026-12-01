import type { AdminRole, MemberRole, Role } from '@/types';

export const MEMBER_ROLES: MemberRole[] = ['individual', 'corporate', 'student'];
export const ADMIN_ROLES: AdminRole[] = ['editor', 'publisher', 'admin'];

export const isMember = (r?: Role | null): r is MemberRole =>
  !!r && (MEMBER_ROLES as Role[]).includes(r);

export const isAdmin = (r?: Role | null): r is AdminRole =>
  !!r && (ADMIN_ROLES as Role[]).includes(r);

/** Which area of the site a role may open. The backend must enforce the same rules. */
export function canAccess(role: Role | null | undefined, pathname: string): boolean {
  if (pathname.startsWith('/admin')) return isAdmin(role);
  if (pathname.startsWith('/member')) return isMember(role) || isAdmin(role);
  return true;
}

/** Corporate-only member features (job posting, organisation, company news). */
export const corporateOnly = ['/member/organisation', '/member/jobs/post'];
