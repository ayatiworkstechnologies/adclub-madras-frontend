import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageOverview } from '@/components/admin/content/PageOverview';
import { AdminError } from '@/components/admin/ui/States';
import { adminGet } from '@/lib/api/admin.server';
import { contentAbilities } from '@/lib/auth/permissions';
import { requireAdmin } from '@/lib/auth/session';
import type { PageSummary } from '@/types/content';

type Props = { params: Promise<{ page: string }> };

export const metadata: Metadata = { title: 'Page sections' };

export default async function PageSections({ params }: Props) {
  const [{ permissions }, { page }] = await Promise.all([requireAdmin(), params]);
  const result = await adminGet<PageSummary>(`/content/pages/${encodeURIComponent(page)}`);
  if (!result.ok) {
    if (result.reason !== 'unavailable') notFound();
    return <AdminError title="The page did not load" description="The CMS server did not respond as expected." />;
  }
  return <PageOverview initial={result.data} canPublish={contentAbilities(permissions, page).canPublish} />;
}
