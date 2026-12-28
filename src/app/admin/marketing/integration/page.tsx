import { notFound } from 'next/navigation';
import { IntegrationView } from '@/components/admin/meta/IntegrationView';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'Integration Settings' };

export default async function MetaIntegrationPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('settings.manage')) notFound();
  return <IntegrationView />;
}
