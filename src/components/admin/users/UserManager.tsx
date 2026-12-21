'use client';

import { useState } from 'react';
import { SearchX, UserPlus } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { FilterBar } from '@/components/admin/ui/FilterBar';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Pager } from '@/components/admin/ui/Pager';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { Tag } from '@/components/admin/ui/Tag';
import { useToast } from '@/components/admin/ui/Toaster';
import { usePagedList } from '@/components/admin/ui/usePagedList';
import { formatDateTime } from '@/lib/admin/format';
import { listUsers, type UserQuery } from '@/lib/api/users';
import { cn } from '@/lib/utils/cn';
import type { PasswordLink, RoleItem, UserItem } from '@/types/admin';
import { PasswordLinkDialog } from './PasswordLinkDialog';
import { UserDialog } from './UserDialog';

const EVERYONE: UserQuery = { search: '', role: '', status: '', page: 1 };
const STATUSES = [
  { value: '', label: 'Active and deactivated' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Deactivated' },
];

/** CMS accounts: find, add, edit, deactivate, and hand out password links. */
export function UserManager({ roles, ownId, canManage }: { roles: RoleItem[]; ownId: number; canManage: boolean }) {
  const notify = useToast();
  const list = usePagedList(listUsers, EVERYONE);
  const { data, error, loading } = list;
  // `visit` gives each opening its own form. Dialogs stay mounted after closing, so they can return focus.
  const [form, setForm] = useState<{ user: UserItem | null; visit: number; open: boolean } | null>(null);
  const [link, setLink] = useState<{ name: string; link: PasswordLink; open: boolean } | null>(null);

  const open = (user: UserItem | null) => setForm((f) => ({ user, visit: (f?.visit ?? 0) + 1, open: true }));
  const close = () => setForm((f) => f && { ...f, open: false });
  const roleName = (code: string) => roles.find((r) => r.code === code)?.name ?? code;

  const columns: Column<UserItem>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (u) => (
        <>
          {canManage ? (
            <button type="button" onClick={() => open(u)} className="cursor-pointer text-left font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
              {u.full_name}
            </button>
          ) : (
            <span className="font-semibold">{u.full_name}</span>
          )}
          {u.id === ownId && ' (you)'}
          <span className="block text-base text-ink/75">{u.email}</span>
        </>
      ),
    },
    { id: 'role', header: 'Role', cell: (u) => u.roles.map(roleName).join(', ') },
    { id: 'status', header: 'Status', cell: (u) => (u.is_active ? <Tag tone="positive">Active</Tag> : <Tag tone="muted">Deactivated</Tag>) },
    { id: 'login', header: 'Last login', cell: (u) => (u.last_login_at ? formatDateTime(u.last_login_at) : 'Never') },
    { id: 'sessions', header: 'Logged in on', align: 'right', cell: (u) => (u.active_sessions === 0 ? 'Nowhere' : `${u.active_sessions} ${u.active_sessions === 1 ? 'device' : 'devices'}`) },
  ];

  return (
    <>
      <PageHeader
        title="Users & Roles"
        description="The people who can log in to this CMS, and what their role allows."
        actions={
          canManage && (
            <AdminButton variant="primary" onClick={() => open(null)}>
              <UserPlus aria-hidden size={18} />
              Add administrator
            </AdminButton>
          )
        }
      />
      <Panel title="Accounts" padded={false}>
        <FilterBar
          searchLabel="Search by name or email"
          search={list.search}
          onSearch={list.type}
          filters={[
            { id: 'role', label: 'Role', value: list.query.role, options: [{ value: '', label: 'Every role' }, ...roles.map((r) => ({ value: r.code, label: r.name }))] },
            { id: 'status', label: 'Status', value: list.query.status, options: STATUSES },
          ]}
          onFilter={list.filter}
          onClear={list.clear}
        />
        {error ? (
          <div className="p-4 sm:p-5">
            <AdminError title="The accounts did not load" description={error} onRetry={list.reload} />
          </div>
        ) : (
          <div aria-busy={loading} className={cn('transition-opacity', loading && data && 'opacity-55')}>
            <DataTable
              caption="CMS accounts"
              columns={columns}
              rows={data?.items ?? []}
              rowKey={(u) => u.id}
              loading={!data}
              empty={
                <AdminEmpty
                  icon={<SearchX aria-hidden size={32} strokeWidth={1.5} />}
                  title="No accounts match"
                  description="Try a different name, role or status."
                  action={<AdminButton onClick={list.clear}>Clear filters</AdminButton>}
                />
              }
            />
            {data && <Pager noun={data.total === 1 ? 'account' : 'accounts'} page={data.page} pageSize={data.page_size} total={data.total} onChange={list.turn} />}
          </div>
        )}
      </Panel>
      {form && (
        <UserDialog
          key={form.visit}
          user={form.user}
          open={form.open}
          roles={roles}
          isSelf={form.user?.id === ownId}
          onClose={close}
          onDone={(message) => {
            close();
            list.reload();
            notify('success', message);
          }}
          onLink={(name, made) => {
            close();
            list.reload();
            setLink({ name, link: made, open: true });
          }}
        />
      )}
      {link && <PasswordLinkDialog {...link} onClose={() => setLink((l) => l && { ...l, open: false })} />}
    </>
  );
}
