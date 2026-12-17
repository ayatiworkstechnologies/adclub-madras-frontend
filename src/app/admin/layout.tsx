import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { AdminShell } from '@/components/admin/shell/AdminShell';
import { SIDEBAR_COOKIE } from '@/lib/admin/sidebar';
import { requireAdmin } from '@/lib/auth/session';
import './admin.css';

export const metadata: Metadata = {
  title: { default: 'CMS', template: '%s | Ad Club CMS' },
  robots: { index: false, follow: false },
};

// Auth-gated: reads the session cookie per request, so this segment opts out of
// prerender/instant validation (Next 16 Cache Components migration step).
export const instant = false;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const collapsed = (await cookies()).get(SIDEBAR_COOKIE)?.value === 'collapsed';

  return (
    <AdminShell user={user} initialCollapsed={collapsed}>
      {children}
    </AdminShell>
  );
}
