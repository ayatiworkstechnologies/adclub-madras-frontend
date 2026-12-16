import type { HeadlinePageContent } from '@/types/headline';

/**
 * Headline, the club newsletter. Issues are copied from the current site
 * (www.adclubmadras.com/headline, 14 Dec 2026). The Jan 2026 PDF was downloaded to
 * `public/pdfs/`; the Maddy's 2025 PDF returns 404 on the live site, so it has no file yet.
 * The banner reuses the Gallery artwork until the Headline artwork is ready.
 */
const IMG = '/images';

export const headlineContent: HeadlinePageContent = {
  banner: {
    eyebrow: 'Headline',
    headingLines: ['Newsletter', 'Archive.'],
    tagline: 'Insights. Ideas.\nIndustry Updates.',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Headline' }],
    image: { src: `${IMG}/headline-banner.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/headline-mob.png`, alt: '', width: 420, height: 600 },
  },

  headline: {
    sectionId: 'headline',
    heading: 'Headline',
    headingLines: [{ segments: [{ text: 'HEADLINE', emphasis: 'outline-highlight' }] }],
    searchPlaceholder: 'Search newsletters…',
    years: [2025, 2026],
    defaultYear: 2026,
    previewLabel: 'Preview',
    downloadLabel: 'Download',
    unavailableLabel: 'PDF not available',
    emptyMessage: 'No newsletters found.',
    issues: [
      { id: 'maddys-2025', title: 'Maddy’s 2025', date: 'Dec 2025', year: 2025 },
      { id: 'advertising-2026', title: 'The Feature of Advertising', date: 'Jan 2026', year: 2026, pdf: '/pdfs/advertising-2026.pdf' },
    ],
  },
};
