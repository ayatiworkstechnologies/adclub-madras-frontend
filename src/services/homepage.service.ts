import { cacheLife, cacheTag } from 'next/cache';
import { CMS_API_URL } from '@/lib/config/server';
import { homepageContent } from '@/data/homepage';
import { homepageFromCms } from '@/lib/cms/homepage';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { getFeaturedEvents, type FeaturedEvents } from './events.service';
import { getHomepageGallery } from './gallery.service';
import type { PublishedSeo } from '@/types/content';
import type { GalleryImage, HomepageSections } from '@/types/homepage';

/**
 * Puts the featured events on the tickets. Past events (none is on now or coming up) take the
 * section's "Recent Events" heading; the tickets and their design stay the same.
 */
export function withEvents(content: HomepageSections, { events, recent }: FeaturedEvents): HomepageSections {
  const section = content.upcomingEvents;
  if (!section) return content;
  const heading = recent && section.recentHeading ? section.recentHeading : {};
  return { ...content, upcomingEvents: { ...section, ...heading, events } };
}

/** Puts the published albums' covers in the collage. `undefined` (no CMS) keeps the design's prints. */
export function withGallery(content: HomepageSections, images: GalleryImage[] | undefined): HomepageSections {
  const section = content.gallery;
  return section && images ? { ...content, gallery: { ...section, images } } : content;
}

/** The parts of the homepage that come from other CMS pages: event tickets and album covers. */
export async function withOtherPages(content: HomepageSections): Promise<HomepageSections> {
  const [events, gallery] = await Promise.all([getFeaturedEvents(), getHomepageGallery()]);
  return withGallery(withEvents(content, events), gallery);
}

/** Reads the published homepage, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedHomepage(apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, 'homepage', timeout);
  return { content: homepageFromCms(page), seo: page.seo };
}

/**
 * Homepage content. With `CMS_ENABLED` the CMS is the only source: a section that is not
 * published there is absent, and is not replaced by local content. Without it, the page
 * uses the typed local data in `src/data/homepage.ts`.
 *
 * Publishing refreshes it at once through `/api/revalidate`. If that call was lost, the
 * five-minute check catches up. When the CMS is down this throws, and Next.js goes on
 * serving the last good page; `expire` is long so that it can do so for any outage.
 */
export async function getHomepage(): Promise<{ content: HomepageSections; seo: PublishedSeo | null }> {
  'use cache';
  cacheTag(contentTag('homepage'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { content: await withOtherPages(homepageContent), seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  const { content, seo } = await loadPublishedHomepage(CMS_API_URL);
  return { content: await withOtherPages(content), seo };
}
