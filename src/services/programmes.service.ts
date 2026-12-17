import { cacheLife, cacheTag } from 'next/cache';
import { programmeFromCms } from '@/lib/cms/programme';
import { fetchPublishedPage } from '@/lib/cms/published';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import type { PublishedSeo } from '@/types/content';
import type { ProgrammeContent, ProgrammeSlug } from '@/types/programmes';

/** Reads a published programme page, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedProgramme(slug: ProgrammeSlug, apiUrl: string, timeout?: number) {
  const page = await fetchPublishedPage(apiUrl, slug, timeout);
  return { content: programmeFromCms(page), seo: page.seo };
}

/** #AdTalks, Sparks and Workshops. `content` is null until something is published; there is no local content. */
export async function getProgrammePage(slug: ProgrammeSlug): Promise<{ content: ProgrammeContent | null; seo: PublishedSeo | null }> {
  'use cache';
  cacheTag(contentTag(slug));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return { content: null, seo: null };
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedProgramme(slug, CMS_API_URL);
}
