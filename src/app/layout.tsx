import type { Metadata } from 'next';
import { Barlow_Condensed, Caveat, Fjalla_One } from 'next/font/google';
import { SITE_METADATA } from '@/lib/constants/site-metadata';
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

// Images in shared links need the site's own address. Set SITE_URL once the production
// domain is confirmed; canonical URLs follow then.
export const metadata: Metadata = {
  ...SITE_METADATA,
  ...(process.env.SITE_URL && { metadataBase: new URL(process.env.SITE_URL) }),
  title: { default: SITE_METADATA.title, template: `%s | ${SITE_METADATA.title}` },
  applicationName: SITE_METADATA.title,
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
