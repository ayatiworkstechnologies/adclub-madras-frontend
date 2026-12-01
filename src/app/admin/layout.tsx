import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionRole } from '@/lib/auth/session';
import { isAdmin } from '@/lib/auth/roles';

const nav = [
  { label: 'Dashboard', href: '/admin/dashboard' },
  { label: 'Pages', href: '/admin/pages' },
  { label: 'Events', href: '/admin/events' },
  { label: 'Gallery', href: '/admin/gallery' },
  { label: 'News', href: '/admin/news' },
  { label: 'Media', href: '/admin/media' },
  { label: 'Members', href: '/admin/members' },
  { label: 'Jobs', href: '/admin/jobs' },
  { label: 'Grievances', href: '/admin/grievances' },
  { label: 'Resources', href: '/admin/resources' },
  { label: 'Users & roles', href: '/admin/users-roles' },
  { label: 'Audit log', href: '/admin/audit-log' },
];

// Auth-gated: reads the session cookie per request, so this segment opts out of
// prerender/instant validation (Next 16 Cache Components migration step).
export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const role = await getSessionRole();
  if (!isAdmin(role)) redirect('/login?next=/admin/dashboard');

  return (
    <div className="grid min-h-screen md:grid-cols-[240px_1fr]">
      <aside className="bg-charcoal p-5 text-white">
        <p className="font-display text-lg font-extrabold uppercase">AdClub CMS</p>
        <nav aria-label="Admin" className="mt-6">
          <ul className="space-y-1">
            {nav.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="block px-3 py-2 font-display font-semibold hover:bg-yellow hover:text-ink">
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className="p-6 md:p-10">{children}</main>
    </div>
  );
}
