import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Settings2 } from 'lucide-react';
import { PREVIEW_TAB, StatusTag, hasUnpublished, previewPath } from '@/components/admin/content/status';
import { AdminLinkButton } from '@/components/admin/ui/Button';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { Tag } from '@/components/admin/ui/Tag';
import { formatDateTime } from '@/lib/admin/format';
import { adminGet } from '@/lib/api/admin.server';
import { requireAdmin } from '@/lib/auth/session';
import type { PageSummary, SectionSummary } from '@/types/content';

export const metadata = { title: 'Site Settings' };

const GROUPS = [
  {
    slug: 'settings',
    title: 'Whole website',
    description: 'Used on every page: the club name and logo, the menu, the footer, contact details, social links and default search details.',
  },
  { slug: 'legal', title: 'Policies', description: 'The privacy policy, terms and conditions, and refund and cancellation policy.' },
] as const;

const columns = (slug: string): Column<SectionSummary>[] => [
  {
    id: 'section',
    header: 'Section',
    cell: (s) => (
      <>
        <Link href={`/admin/pages/${slug}/${s.key}`} className="font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
          {s.label}
        </Link>
        <span className="block text-base text-ink/75 @max-xl:hidden">{s.description}</span>
      </>
    ),
  },
  { id: 'status', header: 'Status', width: '@xl:w-52', cell: (s) => <StatusTag status={s.status} /> },
  { id: 'updated', header: 'Last changed', width: '@xl:w-64', cell: (s) => (s.updated_at ? `${formatDateTime(s.updated_at)}${s.updated_by ? ` by ${s.updated_by}` : ''}` : 'Never') },
];

function SettingsPanel({ page, title, description }: { page: PageSummary; title: string; description: string }) {
  const waiting = page.sections.filter((s) => hasUnpublished(s.status)).length;
  return (
    <Panel
      title={title}
      description={description}
      padded={false}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {waiting > 0 && <Tag tone="attention">{`${waiting} to publish`}</Tag>}
          <AdminLinkButton href={previewPath(page.slug)} target={PREVIEW_TAB} size="sm">
            Preview
          </AdminLinkButton>
          <AdminLinkButton href={`/admin/pages/${page.slug}`} size="sm" variant={waiting > 0 ? 'primary' : 'secondary'}>
            {waiting > 0 ? 'Review and publish' : 'All sections'}
          </AdminLinkButton>
        </div>
      }
    >
      <DataTable
        caption={title}
        columns={columns(page.slug)}
        rows={page.sections}
        rowKey={(s) => s.key}
        empty={<AdminEmpty icon={<Settings2 aria-hidden size={32} strokeWidth={1.5} />} title="Nothing to edit yet" description="These settings appear once the CMS has them." />}
      />
    </Panel>
  );
}

export default async function SettingsPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('content.view')) notFound();
  const pages = await Promise.all(GROUPS.map((g) => adminGet<PageSummary>(`/content/pages/${g.slug}`)));

  return (
    <>
      <PageHeader
        title="Site Settings"
        description="Details shared by every page. Changes stay as drafts until they are published, then the whole website updates."
      />
      <div className="grid gap-6">
        {GROUPS.map((g, i) => {
          const result = pages[i];
          return result.ok ? (
            <SettingsPanel key={g.slug} page={result.data} title={g.title} description={g.description} />
          ) : (
            <AdminError key={g.slug} title={`${g.title} did not load`} description="The CMS server did not respond as expected." />
          );
        })}
      </div>
    </>
  );
}
