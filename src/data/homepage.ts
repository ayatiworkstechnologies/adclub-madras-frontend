import { FOOTER_EVENTS, FOOTER_PROGRAMMES, NAV, SITE } from '@/lib/constants/nav';
import type { HeaderContent, HomepageContent } from '@/types/homepage';

/**
 * Local homepage content.
 *
 * This is the stand-in for the FastAPI CMS response. Edit copy and assets
 * here, never inside components. `homepage.service.ts` decides whether this
 * data or the CMS response is served.
 */

export const headerContent: HeaderContent = {
  logo: { title: `${SITE.name}, home`, href: '/' },
  contactCta: { label: 'Contact', href: '/contact' },
  menuLabel: { open: 'Menu', close: 'Close' },
  primaryLinks: NAV,
  secondaryGroups: [
    { title: 'Programmes', links: FOOTER_PROGRAMMES },
    { title: 'Events', links: FOOTER_EVENTS },
  ],
  contact: {
    title: 'Visit the club',
    address: SITE.address,
    phones: SITE.phone,
    email: SITE.email,
  },
  memberCta: { label: 'Member Login', href: '/login' },
  menuTagline: 'Disrupt with distinction.',
};

export const homepageContent: HomepageContent = {
  hero: {
    headingText: '70+ Years Young, Still Ahead of the Ad Game.',
    headingLines: [
      { segments: [{ text: '70+' }, { text: 'YEARS', emphasis: 'outline-tab' }] },
      { segments: [{ text: 'YOUNG, STILL' }] },
      { segments: [{ text: 'AHEAD OF' }] },
      { segments: [{ text: 'THE AD GAME.' }], size: 'md' },
    ],
    highlightedWords: ['YEARS'],
    description: 'Explore everything from Madras roots to modern advertising, disrupt with distinction.',
    artwork: {
      collage: {
        src: '/images/home/hero-collage.webp',
        alt: 'Collage of the Ripon Building in Chennai with palm trees, the Ad Club eye mark, a film clapperboard and vintage print fragments',
        width: 1520,
        height: 804,
      },
      brushStroke: {
        src: '/images/home/brush-swash.svg',
        alt: '',
        width: 172,
        height: 13,
      },
    },
  },

  heartbeat: {
    headingText: 'The Heartbeat of Creativity since 1956.',
    headingLines: [
      { segments: [{ text: 'THE' }, { text: 'HEARTBEAT', emphasis: 'outline-tab' }] },
      { segments: [{ text: 'OF CREATIVITY' }] },
      { segments: [{ text: 'SINCE 1956.' }] },
    ],
    highlightedWords: ['HEARTBEAT'],
    description:
      'AdClub Madras has been at the heart of Chennai’s advertising industry since 1956, bringing together creative minds, advertising professionals, media leaders, marketers, and students.',
    editorialText:
      'A command center for innovation that invites you to take center stage. Rooted in rich advertising heritage, we’re future-ready and unrivaled. We serve as a catalyst to propel your bold ideas, a space where visionary leaders can converge, and careers accelerate.',
    cta: { label: 'Explore Our Journey', href: '/about' },
    highlightCards: [
      {
        title: 'Bold Ideas',
        subtitle: 'Creative Innovation',
        icon: { src: '/images/home/heartbeat/icon-bold-ideas.webp', alt: '', width: 360, height: 407 },
      },
      {
        title: 'Visionary Minds',
        subtitle: 'Industry Connections',
        icon: { src: '/images/home/heartbeat/icon-visionary-minds.webp', alt: '', width: 360, height: 270 },
      },
      {
        title: 'Career Growth',
        subtitle: 'Future Opportunities',
        icon: { src: '/images/home/heartbeat/icon-career-growth.webp', alt: '', width: 360, height: 287 },
      },
    ],
    decorativeText: { text: 'SINCE 1956.', filledRatio: 0.31 },
    artwork: {
      greenShape: { src: '/images/home/heartbeat/torn-green.webp', alt: '', width: 317, height: 788 },
      yellowShape: { src: '/images/home/heartbeat/yellow-blob.webp', alt: '', width: 448, height: 927 },
      starburst: { src: '/images/home/heartbeat/starburst.svg', alt: '', width: 87, height: 87 },
      mascot: {
        src: '/images/home/heartbeat/mascot-walking.webp',
        alt: '',
        width: 420,
        height: 557,
      },
      cardTexture: { src: '/images/home/heartbeat/torn-card.webp', alt: '', width: 900, height: 623 },
    },
  },
};
