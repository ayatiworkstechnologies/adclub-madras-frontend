import { notFound } from 'next/navigation';
import { EnquiryInbox } from '@/components/admin/enquiries/EnquiryInbox';
import { requireAdmin } from '@/lib/auth/session';

export const metadata = { title: 'Enquiries' };

export default async function EnquiriesPage() {
  const { permissions } = await requireAdmin();
  if (!permissions.includes('enquiries.view')) notFound();
  return <EnquiryInbox canManage={permissions.includes('enquiries.manage')} />;
}
