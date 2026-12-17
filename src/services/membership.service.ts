import { cacheLife, cacheTag } from 'next/cache';
import { membershipContent } from '@/data/membership';
import { membershipFromCms } from '@/lib/cms/membership';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import type { PublishedSeo } from '@/types/content';
import type { MembershipPageSections } from '@/types/membership';

/** Reads the published page, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedMembership(apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, 'membership', timeout);
  return { content: membershipFromCms(page), seo: page.seo };
}

/**
 * The membership page. With `CMS_ENABLED` the CMS is the only source: a section that is not
 * published is absent, and is not replaced by local content. Without it, the page uses
 * `src/data/membership.ts`. Caching works as described in `homepage.service.ts`.
 */
export async function getMembershipPage(): Promise<{ content: MembershipPageSections; seo: PublishedSeo | null }> {
  'use cache';
  cacheTag(contentTag('membership'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { content: membershipContent, seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedMembership(CMS_API_URL);
}
