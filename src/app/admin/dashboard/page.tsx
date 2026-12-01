import { StatusBadge } from '@/components/ui/Badge';

export const metadata = { title: 'CMS dashboard' };

export default function AdminDashboard() {
  return (
    <>
      <h1 className="text-h2">Dashboard</h1>
      <ul className="mt-6 flex gap-3">
        <li><StatusBadge status="draft" /></li>
        <li><StatusBadge status="review" /></li>
        <li><StatusBadge status="published" /></li>
      </ul>
    </>
  );
}
