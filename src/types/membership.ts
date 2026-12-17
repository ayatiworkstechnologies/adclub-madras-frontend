/**
 * Membership page content contracts.
 *
 * The boundary between content (the CMS page `membership`, or local data without
 * CMS_ENABLED) and the UI. Every artwork piece (bubbles, tickets, laurels, icons) is an image
 * in `public/images/membership/` so designers can swap them without code.
 */

import type { PageBannerContent } from './about';
import type { CtaLink, HeadingLine, ImageAsset } from './homepage';

/** "UNITED BY CREATIVITY." intro flanked by the two laurel branches. */
export interface MembershipIntroSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  paragraphs: string[];
  laurelLeft: ImageAsset;
  laurelRight: ImageAsset;
}

/** Colour scheme of a benefit bubble; picks the title/body text colours that sit on its artwork. */
export type BenefitTone = 'ink' | 'green' | 'yellow' | 'charcoal';

export interface MembershipBenefit {
  /** "01", "02" … */
  number: string;
  title: string;
  description: string;
  tone: BenefitTone;
  /** Speech-bubble artwork drawn behind the text (stretched to the card). */
  background: ImageAsset;
  icon: ImageAsset;
}

export interface MembershipBenefitsSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  quote: string;
  /** Scattered ink dots above the headline. */
  dots: ImageAsset;
  benefits: MembershipBenefit[];
}

export interface MembershipTier {
  id: string;
  /** Word set in yellow ("Corporate"). */
  highlight: string;
  /** Rest of the title in ivory ("Membership"). */
  label: string;
  /** Annual fee before tax, in rupees. */
  fee: number;
  /** GST rate in percent. The payable total is derived from fee + GST. */
  gstRate: number;
  /** Who can join, shown under the ticket when given. */
  eligibility?: string;
}

export interface MembershipFeesSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  /** "(April – March)." */
  period: string;
  /** Ticket artwork drawn behind each tier. */
  ticket: ImageAsset;
  tiers: MembershipTier[];
  cta: CtaLink;
}

/** The page as the CMS gives it: a section that is not published is absent and is not drawn. */
export type MembershipPageSections = Partial<MembershipPageContent>;

export interface MembershipPageContent {
  banner: PageBannerContent;
  intro: MembershipIntroSection;
  benefits: MembershipBenefitsSection;
  fees: MembershipFeesSection;
}
