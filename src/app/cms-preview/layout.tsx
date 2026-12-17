import { requireAdmin } from '@/lib/auth/session';

// Reads the session on every request, like the admin area.
export const instant = false;

export default async function PreviewLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}
