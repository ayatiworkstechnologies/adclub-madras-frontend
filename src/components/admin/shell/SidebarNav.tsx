'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type FocusEvent, type MouseEvent } from 'react';
import { LayoutDashboard, type LucideIcon } from 'lucide-react';
import { findModule, moduleHref, visibleGroups } from '@/lib/admin/modules';
import { cn } from '@/lib/utils/cn';

interface ItemProps {
  label: string;
  icon: LucideIcon;
  /** Omitted for modules that are not built yet: they render as text, never as a link. */
  href?: string;
  active?: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}

function NavItem({ label, icon: Icon, href, active = false, collapsed, onNavigate }: ItemProps) {
  const [tipTop, setTipTop] = useState<number | null>(null);

  // The tip is fixed to the viewport, because the sidebar's own scrolling would clip it.
  const show = (e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) => {
    if (!collapsed) return;
    const box = e.currentTarget.getBoundingClientRect();
    setTipTop(box.top + box.height / 2);
  };
  const hide = () => setTipTop(null);
  const tipHandlers = { onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide };

  const row = cn('relative isolate flex min-h-10 items-center gap-3 text-body font-semibold', collapsed ? 'justify-center' : 'px-3');
  const body = (
    <>
      <Icon aria-hidden size={20} strokeWidth={1.75} className="shrink-0" />
      <span className={collapsed ? 'sr-only' : 'min-w-0 grow'}>{label}</span>
    </>
  );

  return (
    <li>
      {href ? (
        <Link
          href={href}
          aria-current={active ? 'page' : undefined}
          onClick={() => {
            hide();
            onNavigate?.();
          }}
          {...tipHandlers}
          className={cn(
            row,
            // The site's tilted yellow tab marks where you are.
            active ? 'text-ink before:absolute before:inset-0 before:-z-10 before:-rotate-1 before:-skew-x-6 before:bg-yellow' : 'text-ivory hover:bg-ivory/12',
          )}
        >
          {body}
        </Link>
      ) : (
        <span {...tipHandlers} className={cn(row, 'cursor-default text-ivory/60')}>
          {body}
          <span className={collapsed ? 'sr-only' : 'shrink-0 border border-ivory/35 px-1.5 text-[0.875rem] leading-5 font-medium'}>
            Soon<span className="sr-only">, not available yet</span>
          </span>
        </span>
      )}
      {collapsed && tipTop !== null && (
        <span aria-hidden style={{ top: tipTop }} className="pointer-events-none fixed left-[4.75rem] z-50 -translate-y-1/2 border-2 border-ink bg-white px-3 py-1 font-semibold whitespace-nowrap text-ink shadow-hard-sm">
          {label}
          {!href && ' (soon)'}
        </span>
      )}
    </li>
  );
}

/** Sidebar links, shared by the desktop rail and the mobile drawer. */
export function SidebarNav({ permissions, collapsed = false, onNavigate }: { permissions: string[]; collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const current = findModule(pathname, permissions)?.module.slug;
  return (
    <nav aria-label="Admin" className={collapsed ? 'space-y-3' : 'space-y-5'}>
      <ul>
        <NavItem label="Dashboard" icon={LayoutDashboard} href="/admin/dashboard" active={pathname === '/admin/dashboard'} collapsed={collapsed} onNavigate={onNavigate} />
      </ul>
      {visibleGroups(permissions).map((group) => (
        <div key={group.label}>
          <h2 className={collapsed ? 'sr-only' : 'mb-1 px-3 text-base leading-6 font-medium text-ivory/75 normal-case not-italic'}>{group.label}</h2>
          <ul className={cn('space-y-0.5', collapsed && 'border-t border-ivory/25 pt-3')}>
            {group.modules.map((m) => (
              <NavItem
                key={m.slug}
                label={m.label}
                icon={m.icon}
                href={m.available ? moduleHref(m) : undefined}
                active={m.slug === current}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
