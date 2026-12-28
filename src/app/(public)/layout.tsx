import { preload } from 'react-dom';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SmoothScroll } from '@/components/animations/SmoothScroll';
import { CampaignCapture } from '@/components/layout/CampaignCapture';
import { siteMetadata } from '@/lib/cms/site-metadata';
import { getSiteSettings } from '@/services/settings.service';

/** Default title, description, sharing image and tab icon, from the site settings. Pages override them. */
export async function generateMetadata(): Promise<Metadata> {
  return siteMetadata(await getSiteSettings());
}

// Smooth scrolling is scoped to the public site only; /admin and /member keep native scrolling.
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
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
      <Header content={{ ...settings.header, logo: { ...settings.header.logo, image: settings.logo } }} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
    </SmoothScroll>
  );
}
