/**
 * About Us content contracts.
 *
 * The boundary between content (local data today, the FastAPI CMS later) and
 * the UI. Components receive only these shapes as props; artwork geometry and
 * animation settings live next to the components, never here.
 */

import type { HeadingLine, ImageAsset } from './homepage';

/** Inner-page banner: eyebrow, two-line green headline, handwritten tagline, breadcrumb trail over the artwork. */
export interface PageBannerContent {
  eyebrow: string;
  /** Headline lines, e.g. ["Who We", "Are?"]. Read as one h1. */
  headingLines: string[];
  /** Different line breaks below 768px, when the design has them. */
  mobileHeadingLines?: string[];
  /** Handwritten line. `\n` breaks it from 768px; below that it runs on one line. */
  tagline: string;
  /** Last crumb is the current page (no href). */
  breadcrumbs: { label: string; href?: string }[];
  /** Full-bleed artwork, 1440 × 600, paper included. Decorative. */
  image: ImageAsset;
  /** Optional portrait artwork (420 × 600) shown below 768px, with the text on top of it. */
  mobileImage?: ImageAsset;
}

/** One button in the About Us section navigation. `sectionId` is the anchor on this page. */
export interface AboutNavItem {
  label: string;
  sectionId: string;
}

/** A handwritten benefit line: `highlight` is set in yellow, `text` follows in ivory. */
export interface BenefitStatement {
  highlight: string;
  text: string;
}

export interface PhoneContact {
  /** Number as printed on the button. */
  label: string;
  /** Dialable value for the `tel:` link (digits, optional leading +). */
  dial: string;
}

export interface LegacySection {
  sectionId: string;
  /** Plain heading for screen readers / SEO ("A Legacy of Creative Minds."). */
  heading: string;
  /** Visual lines; the `outline-highlight` segment is the hollow word with the yellow block. */
  headingLines: HeadingLine[];
  /** The word drawn hollow with the yellow highlight (kept for CMS editors / validation). */
  highlightedWord: string;
  paragraphs: string[];
  photo: ImageAsset;
  benefits: BenefitStatement[];
  contact: {
    /** Lead-in line before the email ("For more information do contact our Secretariat at,"). */
    text: string;
    emailLabel: string;
    email: string;
    phones: PhoneContact[];
  };
}

/** One milestone in the "A Remarkable Journey" timeline. */
export interface HistoricalMilestone {
  /** Stable id from the CMS (used as the React key and DOM id). */
  id: string;
  /** Four-digit year, e.g. "1977". Rendered as an outlined "19" + solid "77". */
  year: string;
  description: string;
  /** Ascending sort key; the slider plays milestones in this order. */
  displayOrder: number;
}

export interface JourneySection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  highlightedWord: string;
  /** Paragraph set beside "JOURNEY". */
  intro: string;
  milestones: HistoricalMilestone[];
  /** Large hollow statement on the right ("GROWN STRONGER."), read by screen readers. */
  statement: string;
}

/** A published president record. `imageUrl` stays optional until the archive supplies a portrait. */
export interface President {
  id: string;
  name: string;
  organisation: string;
  imageUrl?: string;
  imageAlt: string;
  tenureStart: number | string;
  tenureEnd: number | string;
  displayOrder: number;
  isPublished: boolean;
}

export interface PastPresidentsSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  countLabel: string;
  presidents: President[];
}

/** A committee member. `detail` carries designation and company where the archive records them. */
export interface CommitteeMember {
  name: string;
  detail?: string;
}

/** Office bearer ("President", "Secretary", ...). The President is shown as the lead card. */
export interface OfficeBearer extends CommitteeMember {
  role: string;
}

/** One committee term, e.g. "2024-2025". Empty groups are not rendered. */
export interface CommitteeYear {
  id: string;
  /** Display text, e.g. "2024-2025". */
  term: string;
  officeBearers: OfficeBearer[];
  members: CommitteeMember[];
  exOfficio: CommitteeMember[];
  coOpted: CommitteeMember[];
  advisors: CommitteeMember[];
}

export interface ExecutiveCommitteeSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  subheading: string;
  /** Term shown first; falls back to the first entry in `years`. */
  defaultYearId: string;
  /** Newest first. */
  years: CommitteeYear[];
}

/** "Why choose" card: numbered badge, title and short description. */
export interface FacilityFeature {
  title: string;
  description: string;
}

export interface TariffRow {
  label: string;
  member: string;
  nonMember: string;
}

export interface OurFacilitiesSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  /** "The Hub: Where Visionaries Converge & Possibilities Multiply." */
  title: string;
  /** Intro paragraphs, centred under the title. */
  intro: string[];
  whyChoose: { heading: string; tagline: string; features: FacilityFeature[] };
  amenities: { heading: string; intro: string; items: string[] };
  tariff: { heading: string; columns: [string, string, string]; rows: TariffRow[] };
  terms: { heading: string; items: string[] };
  contact: { eyebrow: string; heading: string; description: string; phone: string; email: string };
}

/** One stop on the Legendary Journey slider. The big number is `outline` (hollow) + `solid` (yellow). */
export interface LegendaryMoment {
  id: string;
  /** Text on the year tab below the band, e.g. "1956" or "65 YR". */
  label: string;
  outline: string;
  solid: string;
  /** Short tag after the number, e.g. "Inception". */
  caption?: string;
  description: string;
}

export interface LegendaryJourneySection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  intro: string;
  moments: LegendaryMoment[];
}

export interface AboutPageContent {
  banner: PageBannerContent;
  navItems: AboutNavItem[];
  legacy: LegacySection;
  journey: JourneySection;
  pastPresidents: PastPresidentsSection;
  executiveCommittee: ExecutiveCommitteeSection;
  facilities: OurFacilitiesSection;
  legendaryJourney: LegendaryJourneySection;
}

/** What the page draws. A section that is absent is not published, and must not be drawn. */
export type AboutPageSections = Pick<AboutPageContent, 'banner' | 'navItems'> & Partial<Omit<AboutPageContent, 'banner' | 'navItems'>>;
