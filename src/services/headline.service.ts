import { cacheLife, cacheTag } from 'next/cache';
import { headlineContent } from '@/data/headline';
import { headlineFromCms } from '@/lib/cms/news';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import type { PublishedSeo } from '@/types/content';
import type { HeadlinePageSections } from '@/types/headline';

/** Reads the published page, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedHeadline(apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, 'headline', timeout);
  return { content: headlineFromCms(page), seo: page.seo };
}

/**
 * The headline page. With `CMS_ENABLED` the CMS is the only source: what is not published is absent,
 * and is not replaced by local content. Without it, the page uses `src/data/headline.ts`. Caching
 * works as described in `homepage.service.ts`.
 */
export async function getHeadlinePage(): Promise<{ content: HeadlinePageSections; seo: PublishedSeo | null }> {
  'use cache';
  cacheTag(contentTag('headline'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { content: { banner: headlineContent.banner, headline: headlineContent.headline }, seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedHeadline(CMS_API_URL);
}
