import type { MetadataRoute } from 'next';
import { SITE_PAGES, SITE_URL } from '@/lib/seo/site';
import { getEvents } from '@/services/events.service';
import { getGalleryPage } from '@/services/gallery.service';

/**
 * Every public page, and one entry per published event and album (archived albums are left out
 * with the gallery). Search engines need full addresses: without `SITE_URL` the local address is
 * used, which is only right on this computer.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL ?? 'http://localhost:3000';
  const [events, gallery] = await Promise.all([getEvents(), getGalleryPage()]);
  return [
    ...SITE_PAGES.map((path) => ({ url: path === '/' ? base : `${base}${path}` })),
    ...events.map((event) => ({ url: `${base}/events/${event.slug}` })),
    ...(gallery.grid?.albums ?? []).map((album) => ({ url: `${base}/gallery/${album.slug}` })),
  ];
}
