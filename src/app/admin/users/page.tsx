import { notFound } from 'next/navigation';
import { RoleMatrix } from '@/components/admin/users/RoleMatrix';
import { UserManager } from '@/components/admin/users/UserManager';
import { AdminError } from '@/components/admin/ui/States';
import { adminGet } from '@/lib/api/admin.server';
import { ADMIN_ACCESS } from '@/lib/auth/permissions';
import { requireAdmin } from '@/lib/auth/session';
import type { PermissionItem, RoleItem } from '@/types/admin';

export const metadata = { title: 'Users & Roles' };

export default async function UsersPage() {
  const user = await requireAdmin();
  if (!user.permissions.includes('users.view')) notFound();
  const [roles, permissions] = await Promise.all([adminGet<RoleItem[]>('/roles'), adminGet<PermissionItem[]>('/permissions')]);
  if (!roles.ok || !permissions.ok) return <AdminError title="The accounts did not load" description="The CMS server did not respond as expected." />;
  // Roles of other portals are not given here.
  const cmsRoles = roles.data.filter((r) => r.permissions.includes(ADMIN_ACCESS));
  return (
    <>
      <UserManager roles={cmsRoles} ownId={user.id} canManage={user.permissions.includes('users.manage')} />
      <RoleMatrix roles={cmsRoles} permissions={permissions.data} />
    </>
  );
}
