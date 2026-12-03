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

  advertisingStory: {
    decorativeAssets: {
      greenBand: { src: '/images/home/story/green-band.webp', alt: '', width: 2880, height: 1599 },
    },
    advertisingDna: {
      headingText: 'Advertising DNA.',
      headingLines: [{ segments: [{ text: 'ADVERTISING' }, { text: 'DNA.', emphasis: 'outline-highlight' }] }],
      highlightedWords: ['DNA.'],
      paragraphs: [
        'For over four decades, we’ve honored excellence through MADDYs Advertising Awards, spotlighting the best in the business and inspiring the next generation of talent.',
        'In 2024, the MADDYs Awards broke records with unprecedented entries and introduced India’s first Musical Logo (MOGO) — proving our commitment to innovation, relevance, and active creative community participation.',
      ],
      primaryImage: {
        src: '/images/home/dna/photo-main.webp',
        alt: 'Guests mingling in a packed ballroom at the MADDYs awards night, trophies displayed in front of the stage',
        width: 730,
        height: 411,
      },
      secondaryImage: {
        src: '/images/home/dna/photo-small.webp',
        alt: 'Archival photograph of the MADDYs awards crowd',
        width: 518,
        height: 347,
      },
      handwrittenCaption:
        'Our advertising and creative community in Chennai powers through a year-round calendar of marketing and advertising events in the city, setting the standard for what’s next globally.',
      mascotImage: {
        src: '/images/home/dna/mascot-megaphone.webp',
        alt: '',
        width: 560,
        height: 456,
      },
      decorativeAssets: {
        yellowShape: { src: '/images/home/dna/yellow-torn.webp', alt: '', width: 550, height: 814 },
      },
    },
    maddys: {
      headingText: 'Where Creativity Earns Recognition.',
      headingLines: [
        { segments: [{ text: 'WHERE' }, { text: 'CREATIVITY', emphasis: 'outline-highlight' }] },
        { segments: [{ text: 'EARNS' }] },
        { segments: [{ text: 'RECOGNITION.' }] },
      ],
      highlightedWords: ['CREATIVITY'],
      paragraphs: [
        'For over four decades, MADDYs has celebrated excellence in advertising, recognising outstanding creative ideas and the talent behind them.',
        'The awards continue to bring together advertising professionals and creative agencies, encouraging innovation and recognising exceptional work.',
      ],
      cta: { label: 'Explore MADDYS', href: '/maddys' },
      pencilImage: {
        src: '/images/home/maddys/pencil.webp',
        alt: 'Golden pencil engraved “MADDYS 2026, 44th Madras Advertising Club Awards”',
        width: 1274,
        height: 1140,
      },
      mascotImage: { src: '/images/home/maddys/mascot-peek.webp', alt: '', width: 600, height: 600 },
      curvedText: 'MADDYS',
    },
  },
  education: {
    sectionId: 'advertising-education',
    headingText: 'Advertising Education for Tomorrow’s Trailblazers.',
    headingLines: [
      { segments: [{ text: 'ADVERTISING' }, { text: 'EDUCATION', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'FOR TOMORROW’S' }] },
      { segments: [{ text: 'TRAILBLAZERS.' }] },
    ],
    highlightedWord: 'EDUCATION',
    supportingStatement: 'We don’t just host events, we build futures.',
    paragraphs: [
      'Through our flagship Post Graduate Diploma in\nAdvertising & Marketing (PGDAM), professionals can\nupskill, sharpen expertise, and stay ahead of industry\ntrends. Deputed colleagues and students gain exclusive member discounts, making\nadvertising future-focussed education in Chennai more accessible, and impactful.',
    ],
    mascotImage: {
      src: '/images/home/education/mascot-graduate.webp',
      alt: '',
      width: 640,
      height: 678,
    },
    programmeImage: { src: '/images/home/education/programme-photo.webp', width: 766, height: 600 },
    imageAlt: 'Sepia photograph of a PGDAM class: students with laptops around a conference table listening to a faculty member',
    decorativeAssets: {
      greenStrip: { src: '/images/home/education/green-strip.webp', alt: '', width: 1529, height: 543 },
      photoFrame: { src: '/images/home/education/frame.svg', alt: '', width: 343, height: 293 },
      brushStroke: { src: '/images/home/education/statement-brush.svg', alt: '', width: 172, height: 14 },
      statementLettering: {
        src: '/images/home/education/statement.svg',
        alt: '',
        width: 280,
        height: 50,
        text: 'We don’t just host events, we build futures.',
      },
    },
    ctaLabel: 'Learn More',
    ctaUrl: '/programmes/pgdam',
  },
  industryGrowth: {
    sectionId: 'grow-with-the-industry',
    headingText: 'Grow with the Advertising Industry.',
    headingLines: [
      { segments: [{ text: 'GROW WITH' }] },
      { segments: [{ text: 'THE' }, { text: 'ADVERTISING', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'INDUSTRY.' }] },
    ],
    highlightedWord: 'ADVERTISING',
    description:
      'Be part of a community that defines advertising in India, right here in Chennai, where creativity thrives, careers accelerate, and bold ideas find their stage. For decades, Ad Club Madras has been the place where the industry’s brightest minds come together to inspire, educate, and engage. This is more than a calendar of events; it’s a movement that keeps the pulse of advertising alive and future-ready.',
    ctaLabel: 'Learn More',
    ctaUrl: '/membership',
    decorativeCaption: 'Bold ideas find their stage.',
    decorativeAssets: {
      greenStrip: { src: '/images/home/industry/green-strip.webp', alt: '', width: 2880, height: 995 },
      mascot: { src: '/images/home/industry/mascot-lounging.webp', alt: '', width: 320, height: 207 },
      dottedPath: { src: '/images/home/industry/dotted-path.svg', alt: '', width: 79, height: 138 },
      captionLettering: {
        src: '/images/home/industry/caption.svg',
        alt: '',
        width: 258,
        height: 22,
        text: 'Bold ideas find their stage.',
      },
    },
    // The approved design uses the same club-room photograph for all three programmes.
    programmes: [
      {
        id: 'pgdam',
        title: 'PGDAM',
        imageUrl: '/images/home/industry/club-room.webp',
        imageAlt: 'Sepia photograph of the Advertising Club Madras club room, PGDAM',
      },
      {
        id: 'elevate',
        title: 'Elevate',
        imageUrl: '/images/home/industry/club-room.webp',
        imageAlt: 'Sepia photograph of the Advertising Club Madras club room, Elevate',
      },
      {
        id: 'admates',
        title: 'Admates',
        imageUrl: '/images/home/industry/club-room.webp',
        imageAlt: 'Sepia photograph of the Advertising Club Madras club room, Admates',
      },
    ],
  },
};
