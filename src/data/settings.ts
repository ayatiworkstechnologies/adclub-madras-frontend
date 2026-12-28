import { CLUB_NAME, PGDA_URL } from '@/lib/constants/nav';
import type { SiteSettings } from '@/types/settings';

/**
 * Site settings without the CMS: the club identity, menu, footer and contact details of the
 * approved design. With `CMS_ENABLED` the CMS page `settings` replaces all of it (imported
 * from here by `scripts/import_settings.py`). Members Login is left out: the Member Portal is
 * not part of this release.
 */
const NAV = [
  { label: 'About Us', href: '/about' },
  { label: 'Programmes', href: PGDA_URL },
  { label: 'Become a Member', href: '/membership' },
  { label: 'Ad ‘Clubbin’ Calendar', href: '/events' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Career', href: '/careers' },
  { label: 'Contact', href: '/contact' },
  { label: 'Press Release', href: '/press' },
  { label: 'Headline', href: '/headline' },
];
/** Only pages that exist; add #AdTalks, Sparks and Workshops when they are built. */
const PROGRAMMES = { title: 'Programmes', links: [{ label: 'PGDAM', href: PGDA_URL }] };
const EVENTS = {
  title: 'Events',
  links: [
    { label: 'Event calendar', href: '/events' },
    { label: 'Gallery', href: '/gallery' },
  ],
};

const contact = {
  addressLines: ['57, Bazullah Road,', 'T. Nagar, Chennai – 600 017'],
  phones: ['044 42694778', '8248717152'],
  email: 'advertisingclubmadras@gmail.com',
  otherEmails: ['admin@adclubmadras.com'],
  pan: 'AAAAA5944J',
  gst: '33AAAAA5944J1ZV',
};

export const siteSettings: SiteSettings = {
  name: CLUB_NAME,
  tagline: 'The Advertising & Marketing Community Of Chennai',
  header: {
    logo: { title: `${CLUB_NAME}, home`, href: '/' },
    contactCta: { label: 'Contact', href: '/contact' },
    memberCta: { label: 'Member Login', href: '/login' },
    menuLabel: { open: 'Menu', close: 'Close' },
    primaryLinks: NAV,
    secondaryGroups: [PROGRAMMES, EVENTS],
    contact: { title: 'Visit the club', address: contact.addressLines.join(' '), phones: contact.phones, email: contact.email },
    menuTagline: 'Disrupt with distinction.',
  },
  footer: {
    // Gallery sits under Events.
    columns: [{ title: 'Quick Links', links: NAV.filter((l) => l.href !== '/gallery') }, PROGRAMMES, EVENTS],
    addressTitle: 'Address',
    button: { label: 'Contact', href: '/contact' },
    copyrightYear: '2026',
    legalLinks: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms & Conditions', href: '/terms' },
      { label: 'Refund & Cancellation', href: '/refund-cancellation' },
    ],
    credit: 'Design & Development by Ayatiworks',
  },
  contact,
  // The club's profiles, as on adclubmadras.com. The CMS (Site Settings > Social links) overrides them.
  social: [
    { label: 'LinkedIn', href: 'https://in.linkedin.com/company/advertising-club-madras' },
    { label: 'Instagram', href: 'https://www.instagram.com/advertising_club_madras/' },
  ],
  seo: null,
};
