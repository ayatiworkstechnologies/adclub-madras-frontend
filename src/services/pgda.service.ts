import { cacheLife, cacheTag } from 'next/cache';
import { pgdamContent } from '@/data/pgdam';
import { pgdaFromCms } from '@/lib/cms/pgda';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import type { PublishedSeo } from '@/types/content';
import type { PgdaPageSections } from '@/types/pgda';

/** Reads the published page, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedPgda(apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, 'pgda', timeout);
  return { content: pgdaFromCms(page), seo: page.seo };
}

/**
 * PGDA content. With `CMS_ENABLED` the CMS is the only source: what is not published there is
 * absent, and is not replaced by local content. Without it, the page uses the typed local
 * data in `src/data/pgdam.ts`. Caching works as described in `homepage.service.ts`.
 */
export async function getPgdaPage(): Promise<{ content: PgdaPageSections; seo: PublishedSeo | null }> {
  'use cache';
  cacheTag(contentTag('pgda'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { content: pgdamContent, seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedPgda(CMS_API_URL);
}
