import { AdminLinkButton } from '@/components/admin/ui/Button';
import { PageHeader } from '@/components/admin/ui/PageHeader';

export default function AdminNotFound() {
  return (
    <>
      <PageHeader title="Page not found" description="This address does not exist, or your role does not include it." />
      <AdminLinkButton href="/admin/dashboard" variant="primary">
        Back to dashboard
      </AdminLinkButton>
    </>
  );
}
