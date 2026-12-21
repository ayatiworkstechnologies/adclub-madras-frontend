import Link from 'next/link';
import { BriefcaseBusiness, Check, FileCheck2, ScrollText, UserRound } from 'lucide-react';
import { activityColumns } from '@/components/admin/audit/columns';
import { StatusTag } from '@/components/admin/content/status';
import { JobTag } from '@/components/admin/enquiries/status';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { Panel } from '@/components/admin/ui/Panel';
import { LoadingRegion, Skeleton } from '@/components/admin/ui/Skeleton';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { formatDateTime } from '@/lib/admin/format';
import { adminGet } from '@/lib/api/admin.server';
import { cn } from '@/lib/utils/cn';
import type { DashboardSummary as Summary, RecentDraft, RecentJob, RecentSignIn } from '@/types/admin';

const signInColumns: Column<RecentSignIn>[] = [
  { id: 'name', header: 'Name', cell: (r) => <span className="font-semibold">{r.full_name}</span> },
  { id: 'role', header: 'Role', cell: (r) => r.roles.join(', ') },
  { id: 'time', header: 'Last login', align: 'right', cell: (r) => <time dateTime={r.last_login_at}>{formatDateTime(r.last_login_at)}</time> },
];

const link = 'underline decoration-ink/40 underline-offset-4 hover:decoration-ink';

const draftColumns: Column<RecentDraft>[] = [
  {
    id: 'draft',
    header: 'Draft',
    cell: (d) => (
      <>
        <Link href={`/admin/pages/${d.page_slug}/${d.key}`} className={cn('font-semibold', link)}>
          {d.label}
        </Link>
        <span className="block text-base text-ink/75">{d.page_title}</span>
      </>
    ),
  },
  { id: 'status', header: 'Status', cell: (d) => <StatusTag status={d.status} /> },
  {
    id: 'saved',
    header: 'Last saved',
    align: 'right',
    cell: (d) => (
      <>
        {d.updated_at && <time dateTime={d.updated_at}>{formatDateTime(d.updated_at)}</time>}
        {d.updated_by && <span className="block text-base text-ink/75">by {d.updated_by}</span>}
      </>
    ),
  },
];

const jobColumns: Column<RecentJob>[] = [
  {
    id: 'job',
    header: 'Job',
    cell: (j) => (
      <>
        <span className="font-semibold">{j.title}</span>
        <span className="block text-base text-ink/75">{j.company}</span>
      </>
    ),
  },
  { id: 'state', header: 'Status', cell: (j) => <JobTag state={j.state} /> },
  { id: 'time', header: 'Received', align: 'right', cell: (j) => <time dateTime={j.created_at}>{formatDateTime(j.created_at)}</time> },
];

interface Figure {
  label: string;
  href?: string;
  value: number;
  note?: string;
  alert?: boolean;
}

/** One ruled strip of figures, rather than a card for each number. */
function Figures({ items }: { items: Figure[] }) {
  return (
    <dl className={cn('grid border-2 border-ink bg-white', items.length === 2 && 'md:grid-cols-2', items.length === 3 && 'md:grid-cols-3')}>
      {items.map((item, i) => (
        <div key={item.label} className={cn('flex flex-row-reverse items-center justify-end gap-4 px-5 py-4', i > 0 && 'border-ink max-md:border-t-2 md:border-l-2')}>
          <dt className="min-w-0 leading-tight font-semibold">
            {item.href ? (
              <Link href={item.href} className={link}>
                {item.label}
              </Link>
            ) : (
              item.label
            )}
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

  const { own_access, accounts, security, content, enquiries, activity } = result.data;
  const waiting: Figure[] = [
    ...(content ? [{ label: 'Drafts to publish', value: content.drafts, href: '/admin/pages', note: content.drafts > 0 ? 'Not on the website yet' : 'Everything is published' }] : []),
    ...(enquiries
      ? [
          { label: 'New enquiries', value: enquiries.new, href: '/admin/enquiries', note: 'Waiting for an answer' },
          { label: 'Jobs to check', value: enquiries.jobs_waiting, href: '/admin/enquiries?source=job', note: 'Sent from the Careers page' },
        ]
      : []),
  ];

  return (
    <div className="space-y-6 lg:space-y-8">
      {waiting.length > 0 && <Figures items={waiting} />}

      {content && (
        <Panel title="Published content" description="On the website now, counted from the CMS.">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 @2xl:grid-cols-4 @5xl:grid-cols-6">
            {[{ href: '/admin/pages', label: 'Page sections', published: content.sections_published }, ...content.collections.map((c) => ({ ...c, href: `/admin/pages/${c.page_slug}/${c.key}` }))].map((c) => (
              <div key={c.href} className="flex flex-col-reverse justify-end border-l-4 border-yellow pl-3">
                <dt className="leading-tight">
                  <Link href={c.href} className={link}>
                    {c.label}
                  </Link>
                </dt>
                <dd className="text-2xl leading-tight font-bold tabular-nums">{c.published}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      )}

      <div className={cn('grid items-start gap-6 lg:gap-8', content && enquiries && 'xl:grid-cols-2')}>
        {content && (
          <Panel title="Latest drafts" padded={false}>
            <DataTable
              caption="Drafts that are not on the website, newest first"
              columns={draftColumns}
              rows={content.recent_drafts}
              rowKey={(d) => `${d.page_slug}/${d.key}`}
              empty={<AdminEmpty icon={<FileCheck2 aria-hidden size={32} strokeWidth={1.5} />} title="No drafts waiting" description="Saved changes appear here until they are published." />}
            />
          </Panel>
        )}
        {enquiries && (
          <Panel title="Job submissions" padded={false}>
            <DataTable
              caption="Jobs sent from the Careers page, newest first"
              columns={jobColumns}
              rows={enquiries.recent_jobs}
              rowKey={(j) => j.id}
              empty={<AdminEmpty icon={<BriefcaseBusiness aria-hidden size={32} strokeWidth={1.5} />} title="No jobs sent yet" description="Jobs that companies send from the Careers page appear here." />}
            />
          </Panel>
        )}
      </div>

      {activity && (
        <Panel
          title="Recent activity"
          padded={false}
          actions={
            <Link href="/admin/audit-log" className={cn('font-semibold', link)}>
              See all activity
            </Link>
          }
        >
          <DataTable
            caption="Latest changes in the CMS"
            columns={activityColumns}
            rows={activity}
            rowKey={(a) => a.id}
            empty={<AdminEmpty icon={<ScrollText aria-hidden size={32} strokeWidth={1.5} />} title="No activity yet" description="Changes appear here as soon as someone makes them." />}
          />
        </Panel>
      )}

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
