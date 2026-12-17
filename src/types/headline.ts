/** Headline (club newsletter) page content. Issues are as listed on the current site. */

import type { PageBannerContent } from './about';
import type { HeadingLine } from './homepage';

export interface NewsletterIssue {
  id: string;
  title: string;
  /** Issue month as shown ("Jan 2026"). */
  date: string;
  year: number;
  /** PDF in `public/pdfs/`; missing when the file is not available yet. */
  pdf?: string;
}

export interface HeadlineSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  searchPlaceholder: string;
  years: number[];
  defaultYear: number;
  previewLabel: string;
  downloadLabel: string;
  unavailableLabel: string;
  emptyMessage: string;
  issues: NewsletterIssue[];
}

export interface HeadlinePageContent {
  banner: PageBannerContent;
  headline: HeadlineSection;
}

/** What the page draws: the list is absent while it is not published. */
export interface HeadlinePageSections {
  banner: PageBannerContent;
  headline?: HeadlineSection;
}
