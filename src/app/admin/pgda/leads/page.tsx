import { notFound } from 'next/navigation';
import { LeadsView } from '@/components/admin/pgda/LeadsView';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'PGDA Leads' };

export default async function PgdaLeadsPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('enquiries.view')) notFound();
  return <LeadsView canManage={permissions.includes('enquiries.manage')} />;
}
