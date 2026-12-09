import Image from 'next/image';
import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { FOOTER_CREDIT, PGDA_URL, SITE } from '@/lib/constants/nav';
import { pgdamContent } from '@/data/pgdam';

/**
 * PGDA footer: compact green strip with the programme and Club marks, centred
 * copyright and the studio credit. It stacks cleanly on narrow screens.
 */
export function PgdaFooter() {
  const { logo } = pgdamContent.nav;
  return (
    <footer className="bg-[#168961] text-ivory">
      <div className="about-frame grid min-h-18 items-center gap-6 py-5 text-center sm:grid-cols-[1fr_auto_1fr] sm:gap-10 sm:py-0 sm:text-left">
        <div className="flex items-center justify-center gap-10 sm:justify-start">
          <Link href={PGDA_URL} aria-label="PGDA home">
            <Image src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className="h-9 w-auto" />
          </Link>
          <Link href="/" aria-label="Advertising Club Madras home" className="text-ink">
            <Logo aria-hidden className="h-9 w-auto" />
          </Link>
        </div>
        <p className="font-display  font-medium leading-none text-ivory">&copy; {SITE.year} Advertising Club Madras &middot; PGDA</p>
        <p className="flex items-center justify-center gap-2.5 font-display  font-medium uppercase leading-none tracking-[0.01em] sm:justify-self-end">
          {FOOTER_CREDIT}
          <Image src="/images/pgda/ayati.svg" alt="" width={88} height={88} sizes="24px" className="size-5 rounded-[2px] lg:size-[calc(var(--dp)*22)]" />
        </p>
      </div>
    </footer>
  );
}
