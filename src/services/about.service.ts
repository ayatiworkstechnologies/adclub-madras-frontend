import { cacheLife, cacheTag } from 'next/cache';
import { aboutContent } from '@/data/about';
import { aboutFromCms } from '@/lib/cms/about';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import type { AboutPageContent, AboutPageSections } from '@/types/about';
import type { PublishedSeo } from '@/types/content';

/** The local data in `displayOrder`, without unpublished presidents. CMS content arrives that way. */
function inOrder(content: AboutPageContent): AboutPageContent {
  const milestones = content.journey.milestones.toSorted((a, b) => a.displayOrder - b.displayOrder);
  const presidents = content.pastPresidents.presidents.filter((p) => p.isPublished).toSorted((a, b) => a.displayOrder - b.displayOrder);
  return { ...content, journey: { ...content.journey, milestones }, pastPresidents: { ...content.pastPresidents, presidents } };
}

/** Reads the published page, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedAbout(apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, 'about', timeout);
  return { content: aboutFromCms(page), seo: page.seo };
}

/**
 * About Us content. With `CMS_ENABLED` the CMS is the only source: what is not published
 * there is absent, and is not replaced by local content. Without it, the page uses the typed
 * local data in `src/data/about.ts`. Caching works as described in `homepage.service.ts`.
 */
export async function getAboutPage(): Promise<{ content: AboutPageSections; seo: PublishedSeo | null }> {
  'use cache';
  cacheTag(contentTag('about'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { content: inOrder(aboutContent), seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedAbout(CMS_API_URL);
}
