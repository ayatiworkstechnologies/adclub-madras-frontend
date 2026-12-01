import { getSessionRole } from '@/lib/auth/session';
import { EmptyState } from '@/components/feedback/EmptyState';

export const metadata = { title: 'Member dashboard' };

export default async function MemberDashboard() {
  const role = await getSessionRole();
  return (
    <>
      <h1 className="text-h2">Welcome, {role} member</h1>
      <div className="mt-8">
        <EmptyState title="Nothing to show yet" description="Your events, registrations and membership status will appear here." />
      </div>
    </>
  );
}
