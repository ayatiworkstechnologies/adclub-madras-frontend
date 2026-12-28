import { preload } from 'react-dom';
import { SmoothScroll } from '@/components/animations/SmoothScroll';
import { CampaignCapture } from '@/components/layout/CampaignCapture';
import { PgdaFooter } from '@/components/sections/pgdam/PgdaFooter';
import { PgdaHeader } from '@/components/sections/pgdam/PgdaHeader';
import { getPgdaPage } from '@/services/pgda.service';
import { getSiteSettings } from '@/services/settings.service';

/** PGDA micro-site: its own header and footer instead of the club's. */
export default async function PgdaLayout({ children }: { children: React.ReactNode }) {
  const [{ content }, settings] = await Promise.all([getPgdaPage(), getSiteSettings()]);
  // The paper behind the page is often its largest paint, but the browser only finds it in the
  // stylesheet. Asking for it with the HTML saves that wait.
  preload('/textures/paper-sheet.webp', { as: 'image', fetchPriority: 'high' });
  return (
    <SmoothScroll>
      <CampaignCapture />
      <a
        href="#main"
        data-skip-link
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-yellow focus:p-3"
      >
        Skip to content
      </a>
      <PgdaHeader nav={content.nav} />
      <main id="main">{children}</main>
      <PgdaFooter settings={settings} />
    </SmoothScroll>
  );
}
