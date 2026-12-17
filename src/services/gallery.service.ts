import { cacheLife, cacheTag } from 'next/cache';
import { galleryContent } from '@/data/gallery';
import { galleryFromCms, type CmsAlbum } from '@/lib/cms/gallery';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import type { PublishedSeo } from '@/types/content';
import type { GalleryAlbumRecord, GalleryGridSection } from '@/types/gallery';
import type { ClubEvent } from '@/types/events';
import type { GalleryImage } from '@/types/homepage';
import { getEvents } from './events.service';

/** The homepage collage has eleven places (`GALLERY_SLOTS`). */
export const HOMEPAGE_ALBUMS = 11;

type Gallery = { grid?: GalleryGridSection; seo: PublishedSeo | null };

/** Reads the published gallery, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedGallery(apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, 'gallery', timeout);
  return { ...galleryFromCms(page), seo: page.seo };
}

/** Links each album to its event while that event is published. */
export function withEvents(albums: CmsAlbum[], events: ClubEvent[]): GalleryAlbumRecord[] {
  const byId = new Map(events.map((event) => [event.id, event]));
  return albums.map((album) => {
    const event = album.eventId ? byId.get(album.eventId) : undefined;
    return event ? { ...album, event: { title: event.title, href: event.cta.href } } : album;
  });
}

async function published(): Promise<Gallery & { albums: CmsAlbum[] }> {
  const { grid, albums, seo } = await loadPublishedGallery(CMS_API_URL!);
  return { grid, albums, seo };
}

/**
 * The gallery. With `CMS_ENABLED` the CMS is the only source: an album that is not published
 * is absent, and is not replaced by the archive. Without it, the page uses the archive in
 * `src/data/gallery-archive.ts`. Caching works as described in `homepage.service.ts`.
 */
export async function getGalleryPage(): Promise<Gallery> {
  'use cache';
  cacheTag(contentTag('gallery'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { grid: galleryContent.grid, seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  const { grid, albums, seo } = await published();
  return { grid: grid && { ...grid, albums: withEvents(albums, []) }, seo };
}

/**
 * One album, cached on its own and read from the CMS itself, for the reason given at
 * `getEventBySlug()`. Its event link follows the published calendar.
 */
export async function getAlbumBySlug(slug: string): Promise<GalleryAlbumRecord | undefined> {
  'use cache';
  cacheTag(contentTag('gallery'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return galleryContent.grid.albums.find((album) => album.slug === slug);
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  const album = (await published()).albums.find((item) => item.slug === slug);
  return album && withEvents([album], await getEvents())[0];
}

/** The homepage collage: albums chosen for it, newest first, then the newest others, each with a cover. */
export function homepageAlbums(albums: CmsAlbum[]): GalleryImage[] {
  const covered = albums.filter((album) => album.cover);
  const chosen = [...covered.filter((album) => album.onHomepage), ...covered.filter((album) => !album.onHomepage)];
  return chosen.slice(0, HOMEPAGE_ALBUMS).map((album) => ({
    id: album.id,
    imageUrl: album.cover!.src,
    alt: album.cover!.alt,
    title: album.title,
    albumId: album.id,
    href: `/gallery/${album.slug}`,
  }));
}

/**
 * The homepage's gallery photographs from the published albums. Without `CMS_ENABLED`,
 * `undefined`: the homepage keeps the design's prints.
 */
export async function getHomepageGallery(): Promise<GalleryImage[] | undefined> {
  'use cache';
  cacheTag(contentTag('gallery'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return undefined;
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return homepageAlbums((await published()).albums);
}
