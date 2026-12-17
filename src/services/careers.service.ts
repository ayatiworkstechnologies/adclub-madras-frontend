import { cacheLife, cacheTag } from 'next/cache';
import { careersContent } from '@/data/careers';
import { careersFromCms } from '@/lib/cms/careers';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import type { PublishedSeo } from '@/types/content';
import type { CareersPageSections } from '@/types/careers';

/** Reads the published page, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedCareers(apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, 'careers', timeout);
  return { content: careersFromCms(page), seo: page.seo };
}

/**
 * The careers page. With `CMS_ENABLED` the CMS is the only source: what is not published is absent,
 * and is not replaced by local content. Without it, the page uses `src/data/careers.ts`. Caching
 * works as described in `homepage.service.ts`.
 */
export async function getCareersPage(): Promise<{ content: CareersPageSections; seo: PublishedSeo | null }> {
  'use cache';
  cacheTag(contentTag('careers'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { content: careersContent, seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedCareers(CMS_API_URL);
}
