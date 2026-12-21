import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { Logo } from '@/components/brand/Logo';
import { ArrowCta } from '@/components/ui/ArrowCta';
import { cn } from '@/lib/utils/cn';
import { isDraftFile } from '@/lib/cms/media';
import type { SiteSettings } from '@/types/settings';

/* Desktop artboard helpers (1440 design, footer starts at y = 6043). */
const dp = (value: number) => `calc(var(--dp) * ${value})`;
const artLeft = (x: number) => `calc(50% + var(--dp) * ${x - 720})`;
/** Absolute desktop placement as CSS vars, consumed by `lg:left-(--fx) lg:top-(--fy)`. */
const place = (x: number, y: number) => ({ '--fx': artLeft(x), '--fy': dp(y) }) as CSSProperties;
const PLACED = 'lg:absolute lg:left-(--fx) lg:top-(--fy)';
/** Desktop x of the three link columns. */
const COLUMN_X = [395, 615, 835];

const SOCIAL_ICONS = {
  LinkedIn: {
    viewBox: '0 0 23.49 22.29',
    d: 'M4.93 2.48C4.93 3.13 4.67 3.76 4.21 4.23C3.75 4.69 3.12 4.95 2.46 4.95C1.81 4.95 1.18 4.69 0.72 4.23C0.26 3.76 0 3.13 0 2.48C0 1.82 0.26 1.19 0.72 0.73C1.19 0.26 1.81 0 2.47 0C3.12 0 3.75 0.26 4.21 0.73C4.67 1.19 4.93 1.82 4.93 2.48ZM5 6.79L0.07 6.79L0.07 22.29L5 22.29L5 6.79ZM12.79 6.79L7.89 6.79L7.89 22.29L12.75 22.29L12.75 14.15C12.75 9.62 18.62 9.2 18.62 14.15L18.62 22.29L23.49 22.29L23.49 12.47C23.49 4.83 14.79 5.12 12.75 8.87L12.79 6.79Z',
  },
  Instagram: {
    viewBox: '0 0 24 24',
    d: 'M12 0C8.74 0 8.33 0.02 7.05 0.07C5.78 0.13 4.91 0.33 4.14 0.63C3.35 0.94 2.68 1.35 2.01 2.01C1.35 2.68 0.94 3.35 0.63 4.14C0.33 4.9 0.13 5.77 0.07 7.05C0.01 8.33 0 8.74 0 12C0 15.26 0.02 15.67 0.07 16.95C0.13 18.22 0.33 19.1 0.63 19.86C0.94 20.65 1.35 21.32 2.01 21.99C2.68 22.65 3.35 23.06 4.14 23.37C4.91 23.67 5.78 23.87 7.05 23.93C8.33 23.99 8.74 24 12 24C15.26 24 15.67 23.98 16.95 23.93C18.22 23.87 19.09 23.67 19.86 23.37C20.65 23.06 21.32 22.65 21.99 21.99C22.65 21.32 23.06 20.65 23.37 19.86C23.67 19.1 23.87 18.22 23.93 16.95C23.99 15.67 24 15.26 24 12C24 8.74 23.98 8.33 23.93 7.05C23.87 5.78 23.67 4.9 23.37 4.14C23.06 3.35 22.65 2.68 21.99 2.01C21.32 1.35 20.65 0.94 19.86 0.63C19.09 0.33 18.22 0.13 16.95 0.07C15.67 0.01 15.26 0 12 0ZM12 2.16C15.2 2.16 15.58 2.18 16.85 2.23C18.02 2.29 18.66 2.48 19.08 2.65C19.64 2.86 20.04 3.12 20.46 3.54C20.88 3.96 21.14 4.36 21.35 4.92C21.52 5.35 21.71 5.98 21.77 7.15C21.82 8.42 21.84 8.8 21.84 12C21.84 15.2 21.82 15.58 21.76 16.85C21.7 18.02 21.51 18.65 21.34 19.08C21.12 19.64 20.86 20.04 20.44 20.46C20.03 20.88 19.62 21.14 19.06 21.35C18.64 21.52 18 21.71 16.83 21.77C15.56 21.83 15.18 21.84 11.97 21.84C8.76 21.84 8.38 21.82 7.11 21.76C5.94 21.7 5.3 21.51 4.88 21.34C4.31 21.12 3.92 20.86 3.5 20.44C3.07 20.02 2.81 19.62 2.6 19.06C2.43 18.64 2.24 18 2.18 16.83C2.13 15.57 2.11 15.18 2.11 11.98C2.11 8.79 2.13 8.4 2.18 7.12C2.24 5.95 2.43 5.31 2.6 4.89C2.81 4.32 3.07 3.93 3.5 3.51C3.92 3.09 4.31 2.82 4.88 2.61C5.3 2.44 5.93 2.25 7.1 2.19C8.37 2.15 8.75 2.13 11.95 2.13L12 2.16ZM12 5.84C8.59 5.84 5.84 8.6 5.84 12C5.84 15.4 8.6 18.16 12 18.16C15.41 18.16 18.16 15.4 18.16 12C18.16 8.6 15.4 5.84 12 5.84ZM12 16C9.79 16 8 14.21 8 12C8 9.79 9.79 8 12 8C14.21 8 16 9.79 16 12C16 14.21 14.21 16 12 16ZM19.85 5.6C19.85 6.39 19.2 7.04 18.41 7.04C17.61 7.04 16.97 6.39 16.97 5.6C16.97 4.8 17.61 4.16 18.41 4.16C19.2 4.15 19.85 4.8 19.85 5.6Z',
  },
} as const;

/** Body copy size from the design: 16px at 1440, never below 14px. */
const TEXT = 'font-display text-[0.9375rem] leading-[1.1875] lg:text-[max(14px,calc(var(--dp)*16))]';
const LINK = 'link-underline rounded-xs transition-colors duration-300 hover:text-green focus-visible:text-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink';

/** Column heading with the short ink rule above it (rule = heading + its side padding). */
function ColumnHeading({ children, inset = 10 }: { children: ReactNode; inset?: number }) {
  return (
    <h2
      className="inline-block border-t border-ink pt-3 font-display text-base font-bold normal-case not-italic leading-[1.1875] tracking-[0.03em] lg:px-(--hx) lg:pt-[calc(var(--dp)*11)] lg:text-[max(14px,calc(var(--dp)*16))]"
      style={{ '--hx': dp(inset) } as CSSProperties}
    >
      {children}
    </h2>
  );
}

function LinkColumn({ title, links, x }: { title: string; links: { label: string; href: string }[]; x: number }) {
  return (
    <nav aria-label={title} className={PLACED} style={place(x, 47)}>
      <ColumnHeading>{title}</ColumnHeading>
      <ul className={cn(TEXT, 'mt-4 space-y-3 capitalize lg:mt-[calc(var(--dp)*20)] lg:space-y-[calc(var(--dp)*16)] lg:pl-[calc(var(--dp)*10)]')}>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={LINK}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Site footer on the cream paper sheet.
 *
 * Desktop (>=1024px) reproduces the 1440 artboard (517px tall) with `--dp`:
 * the yellow stadium ring bleeding off the left edge around the logo and
 * tagline, four ruled columns (Quick Links, Programmes, Events, Address),
 * the social icons, the Contact button, and the torn green strip with the
 * copyright, legal links and credit. Below 1024px the same parts stack: ring +
 * brand, a two/four-column link grid, contact block, strip. Everything comes from
 * the site settings; a part whose settings are unpublished is left out. Members
 * Login returns with the Member Portal, after this release.
 */
export function Footer({ settings }: { settings: SiteSettings }) {
  const { name, footer, contact, social } = settings;
  const phones = (contact?.phones ?? []).map((p) => ({ label: p.replace(/^(\d{3}) /, '$1 - '), href: `tel:${p.replace(/\s+/g, '')}` }));
  const legal = footer?.legalLinks ?? [];
  return (
    <footer className="@container paper-tile relative isolate overflow-x-clip text-ink">
      <div className="relative [--dp:calc(min(100cqw,1440px)/1440)] lg:h-[calc(var(--dp)*517)]">
        {/* ---------------- Brand: logo + tagline inside the yellow ring ---------------- */}
        <div className="container-frame relative pt-10 lg:static lg:p-0">
          <div className="relative w-fit py-[calc(1.75rem+26px)] pl-2 pr-20 sm:pr-28 lg:static lg:p-0">
            <span
              aria-hidden
              className="absolute inset-y-0 -left-(--gutter) right-0 rounded-r-full border-[26px] border-l-0 border-yellow lg:left-0 lg:right-auto lg:top-[calc(var(--dp)*46)] lg:bottom-auto lg:h-[calc(var(--dp)*251)] lg:w-[calc(50%+var(--dp)*-361)] lg:[border-width:calc(var(--dp)*51)_calc(var(--dp)*51)_calc(var(--dp)*51)_0]"
            />
            <span
              aria-hidden
              className="absolute -left-(--gutter) top-1/2 h-10 w-5 -translate-y-1/2 rounded-r-full bg-yellow lg:left-0 lg:top-[calc(var(--dp)*138)] lg:h-[calc(var(--dp)*78)] lg:w-[calc(var(--dp)*39.1)] lg:translate-y-0"
            />
            <div className={cn('relative', PLACED)} style={place(102, 101)}>
              <Link href="/" aria-label={`${name}, home`} className="block w-fit rounded-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
                {settings.logo ? (
                  <Image src={settings.logo.src} alt={name} width={settings.logo.width} height={settings.logo.height} unoptimized={isDraftFile(settings.logo.src)} className="h-auto w-[7.5rem] lg:w-[calc(var(--dp)*136)]" />
                ) : (
                  <Logo title={name} className="h-auto w-[7.5rem] lg:w-[calc(var(--dp)*136)]" />
                )}
              </Link>
              {settings.tagline && (
                <p className="mt-3 max-w-[12.5rem] font-display text-base font-bold capitalize leading-[1.1875] tracking-[0.04em] lg:mt-[calc(var(--dp)*14.6)] lg:max-w-[calc(var(--dp)*200)] lg:text-[max(14px,calc(var(--dp)*16))]">
                  {settings.tagline}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ---------------- Link columns + address ---------------- */}
        <div className="container-frame mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-[1fr_1fr_1fr_auto] lg:static lg:mt-0 lg:block lg:p-0">
          {/* Three columns fit the desktop artboard. */}
          {(footer?.columns ?? []).slice(0, COLUMN_X.length).map((column, i) => (
            <LinkColumn key={i} title={column.title} links={column.links} x={COLUMN_X[i]} />
          ))}

          <div className={cn('col-span-2 sm:col-span-3 md:col-span-1', PLACED)} style={place(1055, 47)}>
            {footer && <ColumnHeading inset={3.6}>{footer.addressTitle}</ColumnHeading>}
            {contact && (
            <address className={cn(TEXT, 'mt-3 space-y-3 not-italic lg:mt-[calc(var(--dp)*12)] lg:space-y-[calc(var(--dp)*16)]')}>
              <p>
                {contact.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
              <p>
                {phones.map((p, i) => (
                  <span key={p.href}>
                    {i > 0 && ', '}
                    <a href={p.href} className={LINK}>
                      {p.label}
                    </a>
                  </span>
                ))}
              </p>
              <p>
                <a href={`mailto:${contact.email}`} className={cn(LINK, '[overflow-wrap:anywhere] md:[overflow-wrap:normal]')}>
                  {contact.email}
                </a>
              </p>
            </address>
            )}

            {/* Social */}
            {social && (
            <ul aria-label="Social media" className="mt-8 flex items-center gap-3 lg:absolute lg:left-0 lg:top-[calc(var(--dp)*200)] lg:mt-0 lg:gap-[calc(var(--dp)*12.1)]">
              {social.map((s) => {
                const icon = SOCIAL_ICONS[s.label];
                const svg = (
                  <svg viewBox={icon.viewBox} aria-hidden className="h-6 w-auto lg:h-[calc(var(--dp)*24)]">
                    <path d={icon.d} fill="currentColor" />
                  </svg>
                );
                return (
                  <li key={s.label}>
                    {s.href ? (
                      <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${name} on ${s.label}`} className="block rounded-xs transition-[color,translate] duration-300 hover:-translate-y-0.5 hover:text-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                        {svg}
                      </a>
                    ) : (
                      <span title={s.label} className="block">
                        {svg}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
            )}
          </div>
        </div>

        {/* ---------------- Contact button ---------------- */}
        {footer?.button && (
          <div className="container-frame mt-10 flex flex-wrap items-center gap-x-10 gap-y-6 pl-[calc(var(--gutter)+6px)] lg:static lg:mt-0 lg:block lg:p-0">
            <div className={PLACED} style={place(1055, 320)}>
              <ArrowCta cta={footer.button} frame="offset" arrow={false} press />
            </div>
          </div>
        )}

        {/* ---------------- Torn green strip ---------------- */}
        <div className="relative mt-14 pb-7 pt-14 lg:absolute lg:inset-x-0 lg:top-[calc(var(--dp)*405.2)] lg:mt-0 lg:h-[calc(var(--dp)*111.8)] lg:p-0">
          <Image src="/images/footer/green-strip.webp" alt="" fill sizes="100vw" className="pointer-events-none -z-10 object-cover object-top" />
          <div className="container-frame flex flex-col items-center gap-4 text-center font-display text-base font-medium leading-none text-white md:flex-row md:flex-wrap md:justify-between md:text-left lg:static lg:block lg:p-0 lg:text-[max(14px,calc(var(--dp)*18))]">
            <p className={cn('uppercase', PLACED)} style={place(48, 48.3)}>
              {footer && (
                <>
                  {name} &copy; {footer.copyrightYear}
                </>
              )}
            </p>
            <ul className={cn('flex flex-col items-center gap-2 sm:flex-row sm:gap-0', PLACED)} style={place(417, 46)}>
              {legal.map((l, i) => (
                <li key={l.href} className={cn('flex h-[1.5em] items-center', i > 0 && 'sm:border-l sm:border-white/70 sm:pl-[max(0.9rem,calc(var(--dp)*24))]', i < legal.length - 1 && 'sm:pr-[max(0.9rem,calc(var(--dp)*25))]')}>
                  <Link href={l.href} className={cn(LINK, 'hover:text-yellow focus-visible:text-yellow')}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className={cn('flex items-center gap-[max(5px,calc(var(--dp)*6))] uppercase', PLACED, !footer?.credit && 'invisible')} style={place(1013, 43.8)}>
              {footer?.credit}
              <Image src="/images/footer/credit-rocket.webp" alt="" width={88} height={88} sizes="24px" className="size-5 rounded-[2px] lg:size-[calc(var(--dp)*22)]" />
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
