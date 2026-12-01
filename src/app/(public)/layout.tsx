import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SmoothScroll } from '@/components/animations/SmoothScroll';
import { getHeaderContent } from '@/services/homepage.service';

// Smooth scrolling is scoped to the public site only; /admin and /member keep native scrolling.
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const header = await getHeaderContent();
  return (
    <SmoothScroll>
      <a
        href="#main"
        data-skip-link
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:bg-yellow focus:p-3"
      >
        Skip to content
      </a>
      <Header content={header} />
      <main id="main">{children}</main>
      <Footer />
    </SmoothScroll>
  );
}
