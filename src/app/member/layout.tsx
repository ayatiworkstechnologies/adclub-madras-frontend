import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { getSessionRole } from '@/lib/auth/session';
import { isMember } from '@/lib/auth/roles';
import { getHeaderContent } from '@/services/homepage.service';

const common = [
  { label: 'Dashboard', href: '/member/dashboard' },
  { label: 'Profile', href: '/member/profile' },
  { label: 'Membership', href: '/member/membership' },
  { label: 'Events', href: '/member/events' },
  { label: 'Jobs', href: '/member/jobs' },
  { label: 'Resources', href: '/member/resources' },
  { label: 'Announcements', href: '/member/announcements' },
  { label: 'Grievances', href: '/member/grievances' },
];

// Auth-gated: reads the session cookie per request, so this segment opts out of
// prerender/instant validation (Next 16 Cache Components migration step).
export const instant = false;

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const role = await getSessionRole();
  if (!isMember(role)) redirect('/login?next=/member/dashboard');

  // Role-aware navigation. The backend must enforce the same permissions.
  const items =
    role === 'corporate'
      ? [...common, { label: 'Organisation', href: '/member/organisation' }]
      : role === 'student'
        ? [...common, { label: 'PGDA materials', href: '/member/resources/pgda' }]
        : common;

  const header = await getHeaderContent();

  return (
    <>
      <Header content={header} />
      <div className="container-page grid gap-8 px-5 py-10 md:grid-cols-[220px_1fr] md:px-10">
        <nav aria-label="Member">
          <ul className="space-y-1">
            {items.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="block border-2 border-transparent px-3 py-2 font-display font-semibold hover:border-ink hover:bg-yellow">
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <main>{children}</main>
      </div>
    </>
  );
}
