import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PanelsTopLeft } from 'lucide-react';
import { hasUnpublished } from '@/components/admin/content/status';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { Tag } from '@/components/admin/ui/Tag';
import { adminGet } from '@/lib/api/admin.server';
import { requireAdmin } from '@/lib/auth/session';
import type { PageSummary } from '@/types/content';

export const metadata = { title: 'Pages' };

const columns: Column<PageSummary>[] = [
  {
    id: 'page',
    header: 'Page',
    cell: (p) => (
      <>
        <Link href={`/admin/pages/${p.slug}`} className="font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
          {p.title}
        </Link>
        <span className="block text-base text-ink/75 @max-xl:hidden">{p.description}</span>
      </>
    ),
  },
  { id: 'live', header: 'Published', cell: (p) => `${p.sections.filter((s) => s.published_at).length} of ${p.sections.length} sections` },
  {
    id: 'waiting',
    header: 'Waiting',
    cell: (p) => {
      const waiting = p.sections.filter((s) => hasUnpublished(s.status)).length + p.collections.reduce((sum, c) => sum + c.waiting, 0);
      return waiting > 0 ? <Tag tone="attention">{`${waiting} to publish`}</Tag> : 'Nothing';
    },
  },
];

export default async function PagesPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('content.view')) notFound();
  const pages = await adminGet<PageSummary[]>('/content/pages');

  return (
    <>
      <PageHeader title="Pages" description="Edit the website's pages section by section. Nothing changes on the website until it is published." />
      {pages.ok ? (
        <Panel title="All pages" padded={false}>
          <DataTable
            caption="Pages"
            columns={columns}
            rows={pages.data}
            rowKey={(p) => p.slug}
            empty={
              <AdminEmpty
                icon={<PanelsTopLeft aria-hidden size={32} strokeWidth={1.5} />}
                title="No pages to edit yet"
                description="Each page appears here once it is connected to the CMS. Until then the website shows its built-in content."
              />
            }
          />
        </Panel>
      ) : (
        <AdminError title="The pages did not load" description="The CMS server did not respond as expected." />
      )}
    </>
  );
}
