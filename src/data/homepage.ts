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
  membership: {
    sectionId: 'membership',
    headingText: 'Don’t Just Disrupt, Do It With Distinction.',
    headingLines: [
      { segments: [{ text: 'DON’T JUST' }, { text: 'DISRUPT,', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'DO IT WITH' }] },
      { segments: [{ text: 'DISTINCTION.' }] },
    ],
    highlightedWord: 'DISRUPT,',
    artworkHeading: 'INSPIRE. EDUCATE. ENGAGE.',
    supportingStatement: 'Join us to Inspire. Educate. Engage. And be the heartbeat of India’s advertising community.',
    paragraphs: [
      'Because this is where Chennai’s advertising story is written every day. At Ad Club Madras, you don’t just watch the industry evolve, you’re part of the movement that drives it. From the iconic MADDYs that celebrates creativity, to PGDAM that shapes tomorrow’s leaders, we’ve set the stage, and the spotlight is on you.',
    ],
    mascotImage: { imageUrl: '/images/home/membership/mascot-sticker.webp', alt: '', width: 520, height: 637 },
    decorativeIllustration: {
      imageUrl: '/images/home/membership/event-crowd.webp',
      alt: 'Guests mingling in a ballroom at an awards evening, trophies displayed beside the stage',
      width: 710,
      height: 448,
    },
    decorativeAssets: {
      yellowShape: { src: '/images/home/membership/yellow-disc.webp', alt: '', width: 520, height: 637 },
      photoFrame: { src: '/images/home/membership/photo-frame.svg', alt: '', width: 284, height: 180 },
      photoMask: { src: '/images/home/membership/photo-mask.svg', alt: '', width: 237, height: 149 },
      artworkHeadingLettering: {
        src: '/images/home/membership/motto.svg',
        alt: '',
        width: 234,
        height: 31,
        text: 'INSPIRE. EDUCATE. ENGAGE.',
      },
      statementLettering: {
        src: '/images/home/membership/statement.svg',
        alt: '',
        width: 240,
        height: 114,
        text: 'Join us to Inspire. Educate. Engage. And be the heartbeat of India’s advertising community.',
      },
    },
    primaryCta: { label: 'Explore Membership', href: '/membership' },
    // No public application/registration route exists yet; points at the membership page until it does.
    secondaryCta: { label: 'Join Ad Club Madras', href: '/membership' },
  },
  upcomingEvents: {
    sectionId: 'upcoming-events',
    heading: 'Upcoming Events.',
    headingLines: [{ segments: [{ text: 'UPCOMING' }, { text: 'EVENTS.', emphasis: 'outline-highlight' }] }],
    highlightedWord: 'EVENTS.',
    description: 'Discover upcoming talks, creative sessions, and industry conversations that inspire, connect, and engage.',
    // Sample content from the approved design, for layout review only (`isSample`).
    // Replace with published events from the CMS before launch.
    events: [
      { id: 'sample-special-talk-1', title: 'Special Talk', slug: 'special-talk', startDate: '2026-01-09', category: 'Special Talk', isSample: true },
      { id: 'sample-adtalks-1', title: '#ADTALKS', slug: 'adtalks', startDate: '2026-01-23', category: '#AdTalks', isSample: true },
      { id: 'sample-special-talk-2', title: 'Special Talk', slug: 'special-talk-2', startDate: '2026-01-09', category: 'Special Talk', isSample: true },
      { id: 'sample-adtalks-2', title: '#ADTALKS', slug: 'adtalks-2', startDate: '2026-08-08', category: '#AdTalks', isSample: true },
    ],
    emptyMessage: 'New talks and sessions are being scheduled. See the full calendar for what’s coming up.',
    ctaLabel: 'View All Events',
    ctaUrl: '/events',
    decorativeAssets: {
      mascot: { src: '/images/home/events/mascot-hanging.webp', alt: '', width: 330, height: 458 },
      label: { src: '/images/home/events/label.webp', alt: '', width: 560, height: 392 },
      pushpin: { src: '/images/home/events/pushpin.webp', alt: '', width: 145, height: 138 },
    },
  },
  gallery: {
    sectionId: 'gallery',
    heading: 'Discover Our Gallery Moments.',
    headingLines: [
      { segments: [{ text: 'DISCOVER OUR' }, { text: 'GALLERY', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'MOMENTS.' }] },
    ],
    highlightedWord: 'GALLERY',
    description: 'Explore photographs and memorable moments from AdClub Madras events, industry gatherings, workshops, and advertising award celebrations.',
    // Sample photographs from the approved design, for layout review only.
    // Replace with published gallery photos (and their album links) from the CMS before launch.
    images: [
      { id: 'sample-gallery-1', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room archive', albumId: 'sample-club-room' },
      { id: 'sample-gallery-2', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, wide view', albumId: 'sample-club-room' },
      { id: 'sample-gallery-3', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, members’ table', albumId: 'sample-club-room' },
      { id: 'sample-gallery-4', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, reading corner', albumId: 'sample-club-room' },
      { id: 'sample-gallery-5', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, poster wall', albumId: 'sample-club-room' },
      { id: 'sample-gallery-6', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, lamp-lit desk', albumId: 'sample-club-room' },
      { id: 'sample-gallery-7', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, after hours', albumId: 'sample-club-room' },
      { id: 'sample-gallery-8', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, entrance', albumId: 'sample-club-room' },
      { id: 'sample-gallery-9', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, trophy shelf', albumId: 'sample-club-room' },
      { id: 'sample-gallery-10', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, bookshelves', albumId: 'sample-club-room' },
      { id: 'sample-gallery-11', imageUrl: '/images/home/gallery/sample-clubroom.webp', alt: 'Sepia photograph of the Advertising Club Madras club room, established 1956', title: 'Club room, window seat', albumId: 'sample-club-room' },
    ],
    ctaLabel: 'View All',
    ctaUrl: '/gallery',
    decorativeAssets: {
      backdrop: { src: '/images/home/gallery/green-oval.webp', alt: '', width: 2160, height: 1428 },
      mascot: { src: '/images/home/gallery/mascot-camera.webp', alt: '', width: 312, height: 341 },
      squiggleLeft: { src: '/images/home/gallery/squiggle-left.svg', alt: '', width: 465, height: 252 },
      squiggleRight: { src: '/images/home/gallery/squiggle-right.svg', alt: '', width: 280, height: 444 },
    },
  },
};