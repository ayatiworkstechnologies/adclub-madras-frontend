/**
 * Gallery page content contracts.
 *
 * Albums come from the CMS page `gallery`; without CMS_ENABLED, from the archive in `src/data/gallery-archive.ts`. Banner artwork and the photo frame are
 * images in `public/images/gallery/` so designers can swap them without code.
 */

import type { PageBannerContent } from './about';
import type { HeadingLine, ImageAsset, LinkItem } from './homepage';

/** One album. Its page is `/gallery/{slug}`. */
export interface GalleryAlbumRecord {
  id: string;
  slug: string;
  title: string;
  /** ISO date, `YYYY-MM-DD`. */
  date: string;
  hostedBy: string;
  /** Venue line shown under "Hosted by" (the CMS `hostDesignation`). */
  venue: string;
  /** Host company, when the CMS has one distinct from `hostedBy`. */
  company?: string;
  /** Optional heading above the description. */
  descriptionTitle?: string;
  /** Plain paragraphs; a paragraph may hold line breaks (`\n`). */
  description: string[];
  /** Cover photo; albums without one show `noCoverLabel`. */
  cover?: { src: string; alt: string; thumb?: string };
  /** Full-size photo URLs in album order. */
  photos: string[];
  /** Small copies of `photos`, same order, for the grid and strip. Absent: the full photos are used. */
  thumbs?: string[];
  /** The album's event, while it is published. */
  event?: { title: string; href: string };
  seoTitle?: string;
  seoDescription?: string;
}

export interface GalleryGridSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  description: string;
  /** Hollow word drawn at the right of the heading ("GALLERY"). */
  sideWord: string;
  /** Torn ivory frame drawn over each cover photo (its centre is transparent). */
  photoFrame: ImageAsset;
  /** Text shown in the frame when an album has no cover photo. */
  noCoverLabel: string;
  /** Label of each card's button; the link goes to the album page. */
  ctaLabel: string;
  pageSize: number;
  emptyMessage: string;
  albums: GalleryAlbumRecord[];
}

/** Shared artwork and labels for every album page (`/gallery/{slug}`). */
export interface GalleryDetailContent {
  banner: PageBannerContent;
  back: LinkItem;
  /** Label of the photo count chip: "Pictures : (60)". */
  countLabel: string;
  /** Photos per page of the grid (4 columns on desktop). */
  pageSize: number;
  /** Shown when an album has no photos. */
  emptyMessage: string;
}

export interface GalleryPageContent {
  banner: PageBannerContent;
  grid: GalleryGridSection;
}
