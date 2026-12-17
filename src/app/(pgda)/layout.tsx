import { SmoothScroll } from '@/components/animations/SmoothScroll';
import { PgdaFooter } from '@/components/sections/pgdam/PgdaFooter';
import { PgdaHeader } from '@/components/sections/pgdam/PgdaHeader';
import { getPgdaPage } from '@/services/pgda.service';

/** PGDA micro-site: its own header and footer instead of the club's. */
export default async function PgdaLayout({ children }: { children: React.ReactNode }) {
  const { content } = await getPgdaPage();
  return (
    <SmoothScroll>
      <a
        href="#main"
        data-skip-link
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-yellow focus:p-3"
      >
        Skip to content
      </a>
      <PgdaHeader nav={content.nav} />
      <main id="main">{children}</main>
      <PgdaFooter />
    </SmoothScroll>
  );
}
