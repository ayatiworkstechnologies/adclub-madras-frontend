import { notFound } from 'next/navigation';
import { MetaReportsView } from '@/components/admin/meta/ReportsView';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'Campaign Reports' };

export default async function MetaReportsPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('enquiries.view')) notFound();
  return <MetaReportsView canManage={permissions.includes('settings.manage')} />;
}
