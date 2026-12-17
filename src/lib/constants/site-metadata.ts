import type { Metadata } from 'next';

const NAME = 'Advertising Club Madras';
const DESCRIPTION = 'The advertising & marketing community of Chennai since 1956. MADDYs, PGDAM, #AdTalks, events and membership.';

/** Search and sharing defaults for the whole site. */
export const SITE_METADATA = {
  title: NAME,
  description: DESCRIPTION,
  openGraph: { type: 'website', siteName: NAME, title: NAME, description: DESCRIPTION, locale: 'en_IN' },
  twitter: { card: 'summary', title: NAME, description: DESCRIPTION },
} satisfies Metadata;
