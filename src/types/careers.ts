/**
 * Careers page content contracts. Copy follows the current site
 * (www.adclubmadras.com/career); job postings come from the CMS later.
 */

import type { PageBannerContent } from './about';
import type { HeadingLine } from './homepage';

export type JobType = 'Full Time' | 'Part Time' | 'Internship';

/** A published opening from a member company. */
export interface JobPosting {
  id: string;
  title: string;
  companyName: string;
  location: string;
  jobType: JobType;
  description: string;
  applicationEmail: string;
  website?: string;
  tagline?: string;
  logo?: { src: string; alt: string };
}

export interface CareersSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  description: string;
  jobs: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyText: string;
    applyLabel: string;
    items: JobPosting[];
  };
  form: {
    title: string;
    subtitle: string;
    jobTypes: JobType[];
    submitLabel: string;
    successMessage: string;
    errorMessage: string;
  };
}

export interface CareersPageContent {
  banner: PageBannerContent;
  careers: CareersSection;
}

/** What the page draws: the job board is absent while it is not published. */
export interface CareersPageSections {
  banner: PageBannerContent;
  careers?: CareersSection;
}
