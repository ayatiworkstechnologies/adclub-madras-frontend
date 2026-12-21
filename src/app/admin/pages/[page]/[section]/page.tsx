import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CollectionManager } from '@/components/admin/content/CollectionManager';
import { SectionEditor } from '@/components/admin/content/SectionEditor';
import { AdminError } from '@/components/admin/ui/States';
import { adminGet } from '@/lib/api/admin.server';
import { contentAbilities } from '@/lib/auth/permissions';
import { requireAdmin } from '@/lib/auth/session';
import type { CollectionDetail, SectionDetail } from '@/types/content';

type Props = { params: Promise<{ page: string; section: string }> };

export const metadata: Metadata = { title: 'Edit content' };

/** A section or record to edit, or the records of a collection. The backend never gives two of them the same name. */
export default async function EditSection({ params }: Props) {
  const [{ permissions }, { page, section }] = await Promise.all([requireAdmin(), params]);
  const base = `/content/pages/${encodeURIComponent(page)}`;
  const abilities = contentAbilities(permissions, page);
  const result = await adminGet<SectionDetail>(`${base}/sections/${encodeURIComponent(section)}`);
  if (!result.ok) {
    if (result.reason === 'missing') {
      const collection = await adminGet<CollectionDetail>(`${base}/collections/${encodeURIComponent(section)}`);
      if (collection.ok) return <CollectionManager initial={collection.data} abilities={abilities} />;
    }
    if (result.reason !== 'unavailable') notFound();
    return <AdminError title="The content did not load" description="The CMS server did not respond as expected." />;
  }
  return <SectionEditor initial={result.data} abilities={abilities} />;
}
