import { Check, UserRound } from 'lucide-react';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { Panel } from '@/components/admin/ui/Panel';
import { LoadingRegion, Skeleton } from '@/components/admin/ui/Skeleton';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { formatDateTime } from '@/lib/admin/format';
import { adminGet } from '@/lib/api/admin.server';
import { cn } from '@/lib/utils/cn';
import type { DashboardSummary as Summary, RecentSignIn } from '@/types/admin';

const signInColumns: Column<RecentSignIn>[] = [
  { id: 'name', header: 'Name', cell: (r) => <span className="font-semibold">{r.full_name}</span> },
  { id: 'role', header: 'Role', cell: (r) => r.roles.join(', ') },
  { id: 'time', header: 'Last login', align: 'right', cell: (r) => <time dateTime={r.last_login_at}>{formatDateTime(r.last_login_at)}</time> },
];

interface Figure {
  label: string;
  value: number;
  note?: string;
  alert?: boolean;
}

/** One ruled strip of figures, rather than a card for each number. */
function Figures({ items }: { items: Figure[] }) {
  return (
    <dl className="grid border-2 border-ink bg-white md:grid-cols-3">
      {items.map((item, i) => (
        <div key={item.label} className={cn('flex flex-row-reverse items-center justify-end gap-4 px-5 py-4', i > 0 && 'border-ink max-md:border-t-2 md:border-l-2')}>
          <dt className="min-w-0 leading-tight font-semibold">
            {item.label}
            {item.note && <span className="block text-base font-normal text-ink/75">{item.note}</span>}
          </dt>
          <dd className={cn('min-w-8 text-center font-poster text-[2.75rem] leading-none tabular-nums', item.alert ? 'text-danger' : 'text-green')}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export async function DashboardSummary() {
  const result = await adminGet<Summary>('/dashboard/summary');

  if (!result.ok) {
    return (
      <AdminError
        title="The dashboard summary did not load"
        description={
          result.reason === 'forbidden'
            ? 'Your role no longer allows this. Ask a Super Admin to check your access.'
            : 'The CMS server did not respond as expected. Your content is not affected.'
        }
      />
    );
  }

  const { own_access, accounts, security } = result.data;

  return (
    <div className="space-y-6 lg:space-y-8">
      {accounts && security && (
        <Figures
          items={[
            { label: 'CMS accounts', value: accounts.total, note: accounts.disabled > 0 ? `${accounts.disabled} disabled` : 'All active' },
            { label: 'Accounts logged in now', value: security.accounts_signed_in },
            { label: 'Failed logins', value: security.failed_logins, note: `In the last ${security.failed_logins_window_minutes} minutes`, alert: security.failed_logins > 0 },
          ]}
        />
      )}

      <div className={cn('grid items-start gap-6 lg:gap-8', accounts && 'xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]')}>
        {accounts && (
          <div className="grid min-w-0 gap-6 lg:gap-8">
            <Panel title="Recent logins" padded={false}>
              <DataTable
                caption="CMS accounts by most recent login"
                columns={signInColumns}
                rows={accounts.recent_sign_ins}
                rowKey={(r) => r.id}
                empty={<AdminEmpty icon={<UserRound aria-hidden size={32} strokeWidth={1.5} />} title="No logins yet" description="Accounts appear here after they log in." />}
              />
            </Panel>
            <Panel title="Accounts by role">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 @xl:grid-cols-4">
                {accounts.by_role.map((r) => (
                  <div key={r.code} className="flex flex-col-reverse justify-end border-l-4 border-yellow pl-3">
                    <dt className="leading-tight">{r.name}</dt>
                    <dd className="text-2xl leading-tight font-bold tabular-nums">{r.accounts}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          </div>
        )}
        <Panel title="Your access">
          <p>
            You will be logged out at{' '}
            <time dateTime={own_access.session_expires_at} className="font-semibold">
              {formatDateTime(own_access.session_expires_at)}
            </time>
            .{own_access.active_sessions > 1 && ` You are logged in on ${own_access.active_sessions} browsers or devices.`}
          </p>
          <h3 className="mt-5 mb-2 text-lg font-semibold text-green normal-case not-italic">What you can do</h3>
          <ul className="grid gap-x-8 gap-y-1.5 @md:grid-cols-2">
            {own_access.permissions.map((name) => (
              <li key={name} className="flex gap-2 leading-snug">
                <Check aria-hidden size={18} className="mt-0.5 shrink-0 text-green" />
                {name}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

export function DashboardSummarySkeleton() {
  return (
    <LoadingRegion label="Loading dashboard summary" className="space-y-6 lg:space-y-8">
      <div className="border-2 border-ink/25 bg-white p-5">
        <Skeleton className="h-11 w-2/3" />
      </div>
      <div className="space-y-4 border-2 border-ink/25 bg-white p-5">
        <Skeleton className="h-6 w-40" />
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </div>
    </LoadingRegion>
  );
}
