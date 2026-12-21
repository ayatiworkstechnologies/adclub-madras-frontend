import { Suspense } from 'react';
import { DashboardSummary, DashboardSummarySkeleton } from '@/components/admin/dashboard/DashboardSummary';
import { ModuleDirectory } from '@/components/admin/dashboard/ModuleDirectory';
import { QuickActions } from '@/components/admin/dashboard/QuickActions';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { roleLabels } from '@/lib/admin/modules';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'Dashboard' };

export default async function AdminDashboard() {
  // Layouts do not re-run on client navigation, so every admin page checks too.
  const user = await requireAdmin();
  const roles = roleLabels(user.roles).join(', ');

  return (
    <>
      <PageHeader title="Dashboard" description={`Logged in as ${user.full_name}${roles ? ` (${roles})` : ''}.`} />
      <div className="space-y-6 lg:space-y-8">
        <QuickActions permissions={user.permissions} />
        <Suspense fallback={<DashboardSummarySkeleton />}>
          <DashboardSummary />
        </Suspense>
        <ModuleDirectory permissions={user.permissions} />
      </div>
    </>
  );
}
