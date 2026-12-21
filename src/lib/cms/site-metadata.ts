import type { Metadata } from 'next';
import { SITE_METADATA } from '@/lib/constants/site-metadata';
import type { SiteSettings } from '@/types/settings';
import { contentMetadata } from './metadata';

/**
 * The public site's default metadata: the settings' "Search and sharing" section, the club's
 * name in every page title, and the tab icon. Pages set their own title and description on top.
 */
export function siteMetadata(settings: SiteSettings): Metadata {
  const title = settings.seo?.title || settings.name;
  const base = contentMetadata(settings.seo, {
    ...SITE_METADATA,
    openGraph: { ...SITE_METADATA.openGraph, siteName: settings.name },
  });
  return {
    ...base,
    title: { default: title, template: `%s | ${title}` },
    applicationName: settings.name,
    ...(settings.favicon && { icons: { icon: [{ url: settings.favicon }], apple: [{ url: settings.favicon }] } }),
  };
}
