import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AdminLinkButton } from '@/components/admin/ui/Button';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { findModule } from '@/lib/admin/modules';
import { requireAdmin } from '@/lib/auth/session';

type Props = { params: Promise<{ module: string[] }> };

const lookUp = async (params: Props['params']) => {
  const [user, { module: path }] = await Promise.all([requireAdmin(), params]);
  return path.length === 1 ? findModule(`/admin/${path[0]}`, user.permissions)?.module : undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await lookUp(params))?.label ?? 'Page not found' };
}

/**
 * Admin addresses with no page of their own, such as an old bookmark. Modules
 * still to come say so; anything else is a 404 inside the shell. A module's own
 * route takes precedence over this one as soon as it exists.
 */
export default async function MissingModulePage({ params }: Props) {
  const found = await lookUp(params);
  if (!found) notFound();

  return (
    <>
      <PageHeader title={found.label} description={`${found.description}. This section is not available yet.`} />
      <AdminLinkButton href="/admin/dashboard" variant="primary">
        Back to dashboard
      </AdminLinkButton>
    </>
  );
}
