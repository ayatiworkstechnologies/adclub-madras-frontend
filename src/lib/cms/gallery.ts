import { z } from 'zod';
import { galleryContent as design } from '@/data/gallery';
import type { PublishedPage } from '@/types/content';
import type { GalleryAlbumRecord, GalleryGridSection } from '@/types/gallery';
import { headingLines, paragraphs, plain } from './parts';

/**
 * Turns the CMS page `gallery` (`content/gallery.py` in the backend) into the shape the
 * sections draw. Artwork and labels come from the website's code.
 *
 * Albums are public only while the grid section is published, so without it there are none.
 */

const text = z.string();

const photo = z.object({ url: text.min(1), thumb: text.min(1), width: z.number().nullable(), height: z.number().nullable(), alt: text });

const sections = z.object({ grid: z.object({ heading: text, text, empty_message: text }) });

const album = z.object({
  id: text,
  title: text,
  slug: text,
  date: text,
  event: text,
  hosted_by: text,
  venue: text,
  company: text,
  description_title: text,
  description: text,
  cover: photo.nullable(),
  photos: z.array(photo),
  on_homepage: z.boolean(),
  seo_title: text,
  seo_description: text,
});

const collections = z.object({ albums: z.array(album).default([]) });

/** `eventId` is joined with the published events by the gallery service. */
export type CmsAlbum = GalleryAlbumRecord & { onHomepage: boolean; eventId?: string };

export function albumFromCms(record: z.infer<typeof album>): CmsAlbum {
  const optional = (value: string) => value || undefined;
  return {
    id: `album-${record.id}`,
    slug: record.slug,
    title: record.title,
    date: record.date,
    hostedBy: record.hosted_by,
    venue: record.venue,
    company: optional(record.company),
    descriptionTitle: optional(record.description_title),
    description: record.description.trim() ? paragraphs(record.description.trim()) : [],
    cover: record.cover ? { src: record.cover.url, thumb: record.cover.thumb, alt: record.cover.alt || `Cover photo: ${record.title}` } : undefined,
    photos: record.photos.map((p) => p.url),
    thumbs: record.photos.map((p) => p.thumb),
    eventId: record.event ? `event-${record.event}` : undefined,
    onHomepage: record.on_homepage,
    seoTitle: optional(record.seo_title),
    seoDescription: optional(record.seo_description),
  };
}

/** The grid section with its albums, newest first; absent when it is not published. Drafts without a date or address are left out. */
export function galleryFromCms(page: PublishedPage): { grid?: GalleryGridSection; albums: CmsAlbum[] } {
  const cms = sections.partial().parse(page.sections);
  if (!cms.grid) return { albums: [] };
  const albums = collections.parse(page.collections).albums.filter((record) => record.date && record.slug).map(albumFromCms);
  return {
    albums,
    grid: {
      ...design.grid,
      heading: plain(cms.grid.heading),
      headingLines: headingLines(cms.grid.heading, 'outline-highlight'),
      description: cms.grid.text,
      emptyMessage: cms.grid.empty_message,
      albums,
    },
  };
}
