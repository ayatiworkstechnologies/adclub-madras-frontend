import { cacheLife, cacheTag } from 'next/cache';
import { siteSettings } from '@/data/settings';
import { fetchPublishedPage } from '@/lib/cms/published';
import { settingsFromCms } from '@/lib/cms/settings';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import type { SiteSettings } from '@/types/settings';

/** Reads the published settings, uncached. Throws when the CMS does not give a complete answer. */
export async function loadPublishedSettings(apiUrl: string, timeout?: number): Promise<SiteSettings> {
  return settingsFromCms(await fetchPublishedPage(apiUrl, 'settings', timeout));
}

/**
 * What every public page shares: header, menu, footer, contact details and default SEO. With
 * `CMS_ENABLED` the CMS is the only source; without it, `src/data/settings.ts`. Every public page
 * reads this under one tag, so publishing a setting refreshes them all. The admin area and
 * sign-in never call it.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  'use cache';
  cacheTag(contentTag('settings'));
  if (!CMS_API_URL) {
    cacheLife('hours');
    return siteSettings;
  }
  cacheLife({ stale: 30, revalidate: 300, expire: 60 * 60 * 24 * 365 });
  return loadPublishedSettings(CMS_API_URL);
}
