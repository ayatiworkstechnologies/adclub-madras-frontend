import type { Metadata } from 'next';
import { Barlow_Condensed, Caveat, Fjalla_One } from 'next/font/google';
import './globals.css';

// Fonts identified from the approved home-page design. Confirm against Figma.
const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-barlow',
  display: 'swap',
});

// Tall condensed poster face for upright section headlines and card titles
// ("OF CREATIVITY SINCE 1956."). Matched to home-page.pdf by cap height and glyph advances.
const fjalla = Fjalla_One({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-fjalla',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-caveat',
  display: 'swap',
});

const SITE_DESCRIPTION =
  'The advertising & marketing community of Chennai since 1956. MADDYs, PGDAM, #AdTalks, events and membership.';

// `metadataBase`, canonical URLs and an OG image are added once the production domain is confirmed.
export const metadata: Metadata = {
  title: { default: 'Advertising Club Madras', template: '%s | Advertising Club Madras' },
  description: SITE_DESCRIPTION,
  applicationName: 'Advertising Club Madras',
  openGraph: {
    type: 'website',
    siteName: 'Advertising Club Madras',
    title: 'Advertising Club Madras',
    description: SITE_DESCRIPTION,
    locale: 'en_IN',
  },
  twitter: { card: 'summary', title: 'Advertising Club Madras', description: SITE_DESCRIPTION },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline script below adds the `js` class before hydration.
    <html lang="en" className={`${barlow.variable} ${fjalla.variable} ${caveat.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before first paint so animated elements can start hidden (see globals.css). */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
