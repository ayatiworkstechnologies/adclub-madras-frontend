/** Legal pages (Privacy Policy, Terms & Conditions, Refund and Cancellation). Copy is as on the current site. */

import type { PageBannerContent } from './about';
import type { LinkItem } from './homepage';

export type LegalBlock =
  | { kind: 'p'; text: string }
  /** A sentence followed by links (e.g. the contact emails). */
  | { kind: 'links'; text: string; links: LinkItem[] }
  /** A bold lead, a note and stacked lines (e.g. the helpdesk numbers). */
  | { kind: 'lines'; lead: string; text: string; lines: LinkItem[] };

export interface LegalSection {
  /** Sections without a heading are the document's opening paragraphs. */
  heading?: string;
  blocks: LegalBlock[];
}

/** Which text animation the page plays (each legal page has its own). */
export type LegalAnimation = 'blur-words' | 'mask-lines' | 'scrub-words';

export interface LegalPageContent {
  banner: PageBannerContent;
  title: string;
  animation: LegalAnimation;
  sections: LegalSection[];
  /** "Effective date: 13th March 2017" */
  effectiveDate?: { label: string; value: string };
}

/** Links between the three legal pages, shown beside every document. */
export interface LegalNav {
  title: string;
  links: LinkItem[];
}
