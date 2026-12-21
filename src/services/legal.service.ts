import { cacheLife, cacheTag } from 'next/cache';
import { builtInLegal, legalFromCms } from '@/lib/cms/legal';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';

/** Reads the published policies, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedLegal(apiUrl: string, timeout?: number) {
  return legalFromCms(await fetchPublishedPage(apiUrl, 'legal', timeout));
}

/**
 * The three policy pages. With `CMS_ENABLED` the CMS is the only source: an unpublished policy
 * is absent and is not replaced by local content. Caching works as in `homepage.service.ts`.
 */
export async function getLegalPages() {
  'use cache';
  cacheTag(contentTag('legal'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return builtInLegal;
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedLegal(CMS_API_URL);
}
