/** Current PGDA batch microsite. The old /programmes/pgdam URL redirects here (next.config.ts). */
export const PGDA_URL = '/pgda/2026-2027';

export const SITE = {
  name: 'Advertising Club Madras',
  tagline: 'The Advertising & Marketing Community Of Chennai',
  address: '57, Bazullah Road, T. Nagar, Chennai 600 017',
  /** Address as set in the footer design. */
  addressLines: ['57, Bazullah Road,', 'T. Nagar, Chennai – 600 017'],
  phone: ['044 42694778', '8248717152'],
  email: 'advertisingclubmadras@gmail.com',
  year: 2026,
};

/** Main menu, in the live site's order (Home is the logo). */
export const NAV = [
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

/** Menu + footer "Programmes" links. Only pages that exist; add #AdTalks, Sparks, Workshops when they are built. */
export const FOOTER_PROGRAMMES = [{ label: 'PGDAM', href: PGDA_URL }];

/** Menu + footer "Events" links. Only pages that exist; add Event registration when it is built. */
export const FOOTER_EVENTS = [
  { label: 'Event calendar', href: '/events' },
  { label: 'Gallery', href: '/gallery' },
];

/** Footer "Quick Links": the primary pages, Gallery lives under Events. */
export const FOOTER_QUICK_LINKS = NAV.filter((l) => l.href !== '/gallery');

/**
 * Official social profiles. Add the confirmed profile URLs here; until then the
 * footer shows the icons without links.
 */
export const SOCIAL: { label: 'LinkedIn' | 'Instagram'; href?: string }[] = [{ label: 'LinkedIn' }, { label: 'Instagram' }];

export const FOOTER_CREDIT = 'Design & Development by Ayatiworks';

export const LEGAL = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms' },
  { label: 'Refund & Cancellation', href: '/refund-cancellation' },
];
