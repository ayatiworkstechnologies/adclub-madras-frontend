import type { PressPageContent } from '@/types/press';
import { PRESS_ARCHIVE } from './press-archive';

/**
 * Press Release page. The banner and heading copy follow the approved design, which reuses the
 * Gallery banner for now; swap in the Press Release artwork/copy when it is ready.
 */
const IMG = '/images/gallery';

export const pressContent: PressPageContent = {
  banner: {
    eyebrow: 'Gallery',
    headingLines: ['A Glimpse of', 'Our Events.'],
    tagline: 'special moments from Adclub Madras.',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Press Release' }],
    image: { src: `${IMG}/gallery-banner.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/gallery-mob.png`, alt: '', width: 420, height: 600 },
  },

  list: {
    sectionId: 'press',
    heading: 'Moments Worth Framing.',
    headingLines: [
      { segments: [{ text: 'MOMENTS' }, { text: 'WORTH', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'FRAMING.' }] },
    ],
    description: 'Explore the creativity, connections and unforgettable memories that bring the Ad Club Madras community to life.',
    searchPlaceholder: 'Search By Headline Or Social...',
    yearOptions: [
      { label: '2025 - 2026', years: null },
      { label: '2026', years: [2026] },
      { label: '2025', years: [2025] },
    ],
    ctaLabel: 'View Details',
    pageSize: 20,
    emptyMessage: 'No articles match your search.',
    items: PRESS_ARCHIVE,
  },
};
