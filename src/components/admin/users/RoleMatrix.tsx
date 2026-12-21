import { Check, Minus } from 'lucide-react';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { Panel } from '@/components/admin/ui/Panel';
import type { PermissionItem, RoleItem } from '@/types/admin';

/** What each role may do, as the backend enforces it. Roles are set in code, so nothing here can be changed. */
export function RoleMatrix({ roles, permissions }: { roles: RoleItem[]; permissions: PermissionItem[] }) {
  const columns: Column<PermissionItem>[] = [
    { id: 'permission', header: 'Permission', cell: (p) => <span className="font-semibold">{p.name}</span> },
    ...roles.map((role) => ({
      id: role.code,
      header: role.name,
      cell: (p: PermissionItem) => {
        const granted = role.permissions.includes(p.code);
        const Mark = granted ? Check : Minus;
        return (
          <>
            <Mark aria-hidden size={20} className={granted ? 'inline text-green' : 'inline text-ink/40'} />
            <span className="sr-only">{granted ? 'Yes' : 'No'}</span>
          </>
        );
      },
    })),
  ];
  return (
    <Panel title="What each role can do" description="For reference. Roles are the same for everyone and cannot be edited." padded={false} className="mt-6 lg:mt-8">
      <dl className="grid gap-x-8 gap-y-3 border-b-2 border-ink p-4 sm:px-5 @2xl:grid-cols-2 @5xl:grid-cols-4">
        {roles.map((role) => (
          <div key={role.code}>
            <dt className="font-bold">{role.name}</dt>
            <dd className="text-base leading-snug text-ink/75">{role.description}</dd>
          </div>
        ))}
      </dl>
      <DataTable caption="Permissions of each role" columns={columns} rows={permissions} rowKey={(p) => p.code} empty={null} />
    </Panel>
  );
}
