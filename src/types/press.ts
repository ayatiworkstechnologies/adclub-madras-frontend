/**
 * Press Release page content contracts.
 * Articles are copied from the current site (`src/data/press-archive.ts`).
 */

import type { PageBannerContent } from './about';
import type { HeadingLine } from './homepage';

/** One article about the club on a publisher's site. */
export interface PressItem {
  id: string;
  /** Year tab it sits under on the live site. */
  year: number;
  /** Publisher or byline, as the live site shows it ("afaqs", "MN4U Bureau"). */
  publisher: string;
  /** Date text as shown ("Oct 27, 2025"); empty when the live site has none. */
  date: string;
  title: string;
  /** The article on the publisher's site (opens in a new tab). */
  href: string;
}

export interface PressListSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  description: string;
  searchPlaceholder: string;
  /** Year filter: `years: null` is every year. */
  yearOptions: { label: string; years: number[] | null }[];
  ctaLabel: string;
  pageSize: number;
  emptyMessage: string;
  items: PressItem[];
}

export interface PressPageContent {
  banner: PageBannerContent;
  list: PressListSection;
}

/** What the page draws: the list is absent while it is not published. */
export interface PressPageSections {
  banner: PageBannerContent;
  list?: PressListSection;
}
