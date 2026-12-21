import type { CareersPageContent } from '@/types/careers';

/**
 * Careers page. Copy is taken as-is from the current site (www.adclubmadras.com/career,
 * 14 Dec 2026), which has no job postings yet. The banner reuses the Gallery banner
 * artwork until the Careers artwork is ready.
 */
const IMG = '/images';

export const careersContent: CareersPageContent = {
  banner: {
    eyebrow: 'Careers & Job Opportunities',
    headingLines: ['ADVERTISING', 'COMMUNITY.'],
    tagline: 'The Advertising Club\nMadras network.',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Career' }],
    image: { src: `${IMG}/career-banner.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/career-mob.png`, alt: '', width: 420, height: 600 },
  },

  careers: {
    sectionId: 'careers',
    heading: 'Connect talent with Chennai’s advertising community',
    headingLines: [
      { segments: [{ text: 'CONNECT' }, { text: 'TALENT', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'WITH CHENNAI’S' }] },
      { segments: [{ text: 'ADVERTISING' }] },
      { segments: [{ text: 'COMMUNITY' }] },
    ],
    description:
      'Share openings for creative, media, marketing, strategy, and brand communication roles with The Advertising Club Madras network.',
    jobs: {
      title: 'Latest Jobs',
      subtitle: 'Fresh opportunities from member companies',
      emptyTitle: 'No job postings yet.',
      emptyText: 'New career opportunities will appear here once they are published.',
      applyLabel: 'Apply',
      items: [],
    },
    form: {
      title: 'Post a Job',
      subtitle: 'Fill the role details below',
      jobTypes: ['Full Time', 'Part Time', 'Internship'],
      submitLabel: 'Submit Job',
      successMessage: 'Job submitted successfully! It will appear here once the club approves it.',
      errorMessage: 'Something went wrong. Please try again.',
    },
  },
};
