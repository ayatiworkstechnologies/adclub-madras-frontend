import { notFound } from 'next/navigation';
import { ActivityLog } from '@/components/admin/audit/ActivityLog';
import { AdminError } from '@/components/admin/ui/States';
import { adminGet } from '@/lib/api/admin.server';
import { requireAdmin } from '@/lib/auth/session';
import type { AuditFilters } from '@/types/admin';

export const metadata = { title: 'Audit Logs' };

export default async function AuditLogPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('audit.view')) notFound();
  const filters = await adminGet<AuditFilters>('/audit-logs/filters');
  if (!filters.ok) return <AdminError title="The activity log did not load" description="The CMS server did not respond as expected." />;
  return <ActivityLog choices={filters.data} />;
}
