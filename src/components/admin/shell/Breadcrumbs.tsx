'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { findModule, moduleHref } from '@/lib/admin/modules';

/** Dashboard / group / module. On phones only the current page is shown. */
export function Breadcrumbs({ permissions }: { permissions: string[] }) {
  const pathname = usePathname();
  const found = findModule(pathname, permissions);
  const onDashboard = pathname === '/admin/dashboard';
  const inside = found && pathname !== moduleHref(found.module);
  const onReference = pathname === '/admin/ui-reference';
  const current = onDashboard ? 'Dashboard' : onReference ? 'Component reference' : (found?.module.label ?? 'Page not found');

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-2 whitespace-nowrap">
        {!onDashboard && (
          <li className="flex items-center gap-2 max-sm:hidden">
            <Link href="/admin/dashboard" className="underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
              Dashboard
            </Link>
            <span aria-hidden>/</span>
          </li>
        )}
        {found && (
          <li className="flex items-center gap-2 text-ink/70 max-md:hidden">
            {found.group.label}
            <span aria-hidden>/</span>
          </li>
        )}
        {/* Deeper pages name themselves in their title; the trail leads back to the section. */}
        <li aria-current={inside ? undefined : 'page'} className="truncate font-bold">
          {inside ? (
            <Link href={moduleHref(found.module)} className="underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
              {current}
            </Link>
          ) : (
            current
          )}
        </li>
      </ol>
    </nav>
  );
}
