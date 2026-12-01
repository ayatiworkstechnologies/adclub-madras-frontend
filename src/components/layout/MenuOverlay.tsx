'use client';

import Link from 'next/link';
import { forwardRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { HeaderContent } from '@/types/homepage';

interface MenuOverlayProps {
  id: string;
  open: boolean;
  content: HeaderContent;
  pathname: string;
  onNavigate: () => void;
}

const isActive = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

/**
 * Full-screen navigation. Purely presentational: the reveal (yellow then green
 * circular clip from the Menu button), link stagger and focus handling are
 * orchestrated by <Header />.
 */
export const MenuOverlay = forwardRef<HTMLDivElement, MenuOverlayProps>(function MenuOverlay(
  { id, open, content, pathname, onNavigate },
  ref,
) {
  return (
    <div
      ref={ref}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      data-lenis-prevent
      className="invisible fixed inset-0 z-10 overflow-hidden"
    >
      {/* Reveal layers: yellow leads, textured green follows. */}
      <div data-menu-layer="yellow" aria-hidden className="absolute inset-0 bg-yellow" />
      <div data-menu-layer="green" aria-hidden className="absolute inset-0 bg-green">
        <div className="paper-texture absolute inset-0 opacity-35 mix-blend-multiply" />
      </div>

      <div
        data-menu-panel
        className="relative h-full overflow-y-auto overscroll-contain pt-[calc(var(--header-h)+2rem)] pb-10 text-ivory lg:pt-[calc(var(--header-h)+3rem)]"
      >
        <div className="container-frame grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="Main">
            <ol className="flex flex-col">
              {content.primaryLinks.map((item, i) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href} className="overflow-hidden">
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      data-menu-link
                      className="group/link relative flex items-baseline gap-4 py-1 outline-offset-4 md:gap-6"
                    >
                      <span className="w-8 shrink-0 font-hand text-xl text-yellow md:text-2xl" aria-hidden>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="relative inline-block font-display font-extrabold uppercase italic leading-[1.02] text-[clamp(2.4rem,min(7.4vh,9vw),5.25rem)]">
                        {active && (
                          <span
                            aria-hidden
                            className="absolute -inset-x-[0.12em] -bottom-[0.08em] -top-[0.04em] -z-0 rotate-[-2deg] bg-yellow"
                          />
                        )}
                        <span
                          className={cn(
                            'relative inline-block transition-transform duration-500 ease-(--ease-out-expo) group-hover/link:translate-x-3 group-focus-visible/link:translate-x-3',
                            active ? 'text-ink' : 'text-ivory',
                          )}
                        >
                          {item.label}
                        </span>
                        {/* Brush underline */}
                        <span
                          aria-hidden
                          className="absolute bottom-[0.06em] left-0 h-[0.07em] w-full origin-left scale-x-0 bg-yellow transition-transform duration-500 ease-(--ease-out-expo) group-hover/link:scale-x-100 group-focus-visible/link:scale-x-100"
                        />
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="size-6 shrink-0 -translate-x-2 self-center text-yellow opacity-0 transition duration-500 ease-(--ease-out-expo) group-hover/link:translate-x-0 group-hover/link:opacity-100 md:size-9"
                        strokeWidth={2.5}
                      />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>

          <aside className="grid content-start gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:pt-4">
            {content.secondaryGroups.map((group) => (
              <div key={group.title} data-menu-meta>
                <h2 className="mb-3 font-display text-sm font-semibold uppercase not-italic tracking-[0.2em] text-yellow">
                  {group.title}
                </h2>
                <ul className="space-y-1.5">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        onClick={onNavigate}
                        className="link-underline font-display text-xl font-semibold leading-tight md:text-2xl"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div data-menu-meta className="sm:col-span-2 lg:col-span-1">
              <h2 className="mb-3 font-display text-sm font-semibold uppercase not-italic tracking-[0.2em] text-yellow">
                {content.contact.title}
              </h2>
              <address className="space-y-1 font-display text-lg not-italic leading-snug text-ivory/90">
                <p>{content.contact.address}</p>
                <p>
                  {content.contact.phones.map((p, i) => (
                    <span key={p}>
                      {i > 0 && ', '}
                      <a href={`tel:${p.replace(/\s+/g, '')}`} className="link-underline">
                        {p}
                      </a>
                    </span>
                  ))}
                </p>
                <p>
                  <a href={`mailto:${content.contact.email}`} className="link-underline break-all">
                    {content.contact.email}
                  </a>
                </p>
              </address>
            </div>

            <div data-menu-meta className="flex flex-wrap items-center gap-6 sm:col-span-2 lg:col-span-1">
              <Link
                href={content.memberCta.href}
                onClick={onNavigate}
                aria-label={content.memberCta.ariaLabel}
                className="inline-flex h-11 items-center gap-2 border-2 border-ink bg-yellow px-6 font-display text-base font-semibold text-ink shadow-[-4px_4px_0_0_var(--ink)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[-6px_6px_0_0_var(--ink)]"
              >
                {content.memberCta.label}
                <ArrowUpRight aria-hidden className="size-4" strokeWidth={2.5} />
              </Link>
              <p className="font-hand text-2xl text-yellow md:text-3xl">{content.menuTagline}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
});
