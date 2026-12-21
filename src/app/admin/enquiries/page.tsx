import { notFound } from 'next/navigation';
import { EnquiryInbox } from '@/components/admin/enquiries/EnquiryInbox';
import { requireAdmin } from '@/lib/auth/session';
import type { EnquirySource } from '@/types/admin';

export const metadata = { title: 'Enquiries' };

const SOURCES: EnquirySource[] = ['pgda', 'contact', 'job'];

/** `?source=job` opens the list on one form, for links from the dashboard. */
export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ source?: string | string[] }> }) {
  const [{ permissions }, { source }] = await Promise.all([requireAdmin(), searchParams]);
  if (!permissions.includes('enquiries.view')) notFound();
  const form = SOURCES.find((s) => s === source) ?? '';
  return (
    <EnquiryInbox
      key={form}
      initialSource={form}
      canManage={permissions.includes('enquiries.manage')}
      canHandleJobs={permissions.includes('jobs.manage') && permissions.includes('content.edit')}
    />
  );
}
