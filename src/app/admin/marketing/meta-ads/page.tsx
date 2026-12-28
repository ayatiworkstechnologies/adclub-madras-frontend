import { notFound } from 'next/navigation';
import { DashboardView } from '@/components/admin/meta/DashboardView';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'Meta Ads Dashboard' };

export default async function MetaAdsDashboardPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('enquiries.view')) notFound();
  return <DashboardView canManage={permissions.includes('settings.manage')} />;
}
