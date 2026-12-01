import Link from 'next/link';
import { FOOTER_EVENTS, FOOTER_PROGRAMMES, LEGAL, NAV, SITE } from '@/lib/constants/nav';

function Column({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="mb-3 text-xl not-italic">{title}</h3>
      <ul className="space-y-1.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="hover:text-yellow">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-green text-white">
      <div className="container-page grid gap-10 px-5 py-14 md:grid-cols-5 md:px-10">
        <div className="md:col-span-1">
          <p className="font-display text-xl font-extrabold uppercase leading-tight">Advertising Club Madras</p>
          <p className="mt-2">The advertising &amp; marketing community of Chennai</p>
        </div>
        <Column title="Quick links" links={NAV.slice(0, 7)} />
        <Column title="Programmes" links={FOOTER_PROGRAMMES} />
        <Column title="Events" links={FOOTER_EVENTS} />
        <div>
          <h3 className="mb-3 text-xl not-italic">Address</h3>
          <address className="not-italic">
            <p>{SITE.address}</p>
            <p className="mt-2">{SITE.phone.join(', ')}</p>
            <p className="mt-2 break-words">{SITE.email}</p>
          </address>
        </div>
      </div>
      <div className="border-t-2 border-ink bg-charcoal">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-caption md:px-10">
          <p>
            Advertising Club Madras &copy; {SITE.year}
          </p>
          <ul className="flex flex-wrap gap-4">
            {LEGAL.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-yellow">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
