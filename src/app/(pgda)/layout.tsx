import { SmoothScroll } from '@/components/animations/SmoothScroll';
import { PgdaFooter } from '@/components/sections/pgdam/PgdaFooter';
import { PgdaHeader } from '@/components/sections/pgdam/PgdaHeader';

/** PGDA micro-site: its own header and footer instead of the club's. */
export default function PgdaLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <a
        href="#main"
        data-skip-link
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-yellow focus:p-3"
      >
        Skip to content
      </a>
      <PgdaHeader />
      <main id="main">{children}</main>
      <PgdaFooter />
    </SmoothScroll>
  );
}
