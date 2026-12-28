import { notFound } from 'next/navigation';
import { CampaignsView } from '@/components/admin/meta/CampaignsView';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'Campaigns' };

export default async function MetaCampaignsPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('enquiries.view')) notFound();
  return <CampaignsView canManage={permissions.includes('settings.manage')} />;
}
