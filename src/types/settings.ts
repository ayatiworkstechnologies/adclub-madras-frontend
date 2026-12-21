/** Site settings: what every public page shares. From the CMS page `settings` when it is on. */

import type { PublishedSeo } from './content';
import type { HeaderContent, ImageAsset, LinkItem, NavGroup } from './homepage';

export type SocialNetwork = 'LinkedIn' | 'Instagram';

/** The club's contact details, wherever the site shows them. */
export interface ContactSettings {
  addressLines: string[];
  /** As entered; landlines first. */
  phones: string[];
  /** Shown in the menu and footer. */
  email: string;
  /** Shown before `email` on the Contact page. */
  otherEmails: string[];
  pan: string;
  gst: string;
}

export interface FooterContent {
  /** Link columns: the first column, then the menu's link groups. */
  columns: NavGroup[];
  addressTitle: string;
  button?: LinkItem;
  copyrightYear: string;
  legalLinks: LinkItem[];
  credit: string;
}

export interface SiteSettings {
  /** Always set: also names the site to screen readers and in page titles. */
  name: string;
  /** Absent while the club identity is unpublished. */
  tagline?: string;
  logo?: ImageAsset;
  /** Address of the browser tab icon; absent keeps `src/app/favicon.ico`. */
  favicon?: string;
  header: HeaderContent;
  footer?: FooterContent;
  contact?: ContactSettings;
  /** Absent while unpublished; a network without an address shows its icon only. */
  social?: { label: SocialNetwork; href?: string }[];
  seo: PublishedSeo | null;
}
