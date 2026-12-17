import { notFound } from 'next/navigation';
import { UiReference } from '@/components/admin/UiReference';
import { mediaAbilities } from '@/lib/auth/permissions';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'Component reference' };

/** Developer reference for the CMS components. Does not exist in production builds. */
export default async function UiReferencePage() {
  const { permissions } = await requireAdmin();
  if (process.env.NODE_ENV === 'production') notFound();
  return <UiReference {...mediaAbilities(permissions)} />;
}
