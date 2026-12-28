import { notFound } from 'next/navigation';
import { ReportsView } from '@/components/admin/pgda/ReportsView';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'PGDA Reports' };

export default async function PgdaReportsPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('enquiries.view')) notFound();
  return <ReportsView />;
}
