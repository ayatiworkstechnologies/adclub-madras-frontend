import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { MediaLibrary } from '@/components/admin/media/MediaLibrary';
import { MEDIA_VIEW_COOKIE } from '@/lib/admin/media';
import { mediaAbilities } from '@/lib/auth/permissions';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'Media Library' };

export default async function MediaPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('media.view')) notFound();
  const view = (await cookies()).get(MEDIA_VIEW_COOKIE)?.value === 'list' ? 'list' : 'grid';
  return <MediaLibrary initialView={view} {...mediaAbilities(permissions)} />;
}
