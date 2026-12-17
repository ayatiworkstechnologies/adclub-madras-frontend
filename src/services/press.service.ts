import { cacheLife, cacheTag } from 'next/cache';
import { pressContent } from '@/data/press';
import { pressFromCms } from '@/lib/cms/news';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import type { PublishedSeo } from '@/types/content';
import type { PressPageSections } from '@/types/press';

/** Reads the published page, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedPress(apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, 'press', timeout);
  return { content: pressFromCms(page), seo: page.seo };
}

/**
 * The press page. With `CMS_ENABLED` the CMS is the only source: what is not published is absent,
 * and is not replaced by local content. Without it, the page uses `src/data/press.ts`. Caching
 * works as described in `homepage.service.ts`.
 */
export async function getPressPage(): Promise<{ content: PressPageSections; seo: PublishedSeo | null }> {
  'use cache';
  cacheTag(contentTag('press'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { content: pressContent, seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedPress(CMS_API_URL);
}
