'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { House, Menu, X } from 'lucide-react';
import { pgdamContent } from '@/data/pgdam';
import { PGDA_URL } from '@/lib/constants/nav';
import { cn } from '@/lib/utils/cn';
import type { PgdaNav } from '@/types/pgda';

/**
 * PGDA micro-site bar (80px at 1440): PGDA mark, in-page links, "Apply Now".
 * Parchment with a hairline under it; sticky. Below 1024px the links fold
 * into a drop-down panel. `nav` has no links to sections that are not on the page.
 */
export function PgdaHeader({ nav }: { nav: PgdaNav }) {
  const { logo } = pgdamContent.nav;
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-ink/25 bg-parchment">
      <div className="about-frame flex h-16 items-center justify-between gap-3 sm:gap-6 lg:h-20">
        <Link href={PGDA_URL} aria-label="PGDA home" className="shrink-0">
          <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} priority className="h-7 w-auto sm:h-8 lg:h-[38px]" />
        </Link>

        <nav aria-label="PGDA" className={cn('max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:border-b max-lg:border-ink/25 max-lg:bg-parchment max-lg:px-5 max-lg:py-4', !open && 'max-lg:hidden')}>
          <ul className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-9 xl:gap-[3.75rem]">
            {nav.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={() => setOpen(false)} className="link-underline font-display text-[1.0625rem] font-bold leading-none tracking-[0.02em] text-ink">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Back to the Advertising Club Madras site */}
          <Link href="/" aria-label="Advertising Club Madras home" className="inline-flex h-10 items-center gap-2 border-2 border-ink bg-yellow px-2 font-display text-base font-bold leading-none text-ink shadow-[-3px_3px_0_var(--ink)] transition-[translate,box-shadow] duration-200 hover:translate-x-[-1.5px] hover:translate-y-[1.5px] hover:shadow-[-1.5px_1.5px_0_var(--ink)] focus-visible:translate-x-[-1.5px] focus-visible:translate-y-[1.5px] focus-visible:shadow-[-1.5px_1.5px_0_var(--ink)] sm:px-3 lg:h-[42px] lg:px-5">
            <House aria-hidden size={18} strokeWidth={2.2} />
            <span className="max-sm:sr-only">Home</span>
          </Link>
          {nav.cta && (
            <a href={nav.cta.href} className="inline-flex h-10 items-center whitespace-nowrap border-2 border-ink px-2.5 font-display text-sm font-bold leading-none text-ink shadow-[-3px_3px_0_var(--ink)] transition-colors hover:bg-yellow sm:px-5 sm:text-base lg:h-[42px] lg:px-8">
              {nav.cta.label}
            </a>
          )}
          {nav.links.length > 0 && (
            <button type="button" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)} className="grid size-10 place-items-center border-2 border-ink lg:hidden">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
