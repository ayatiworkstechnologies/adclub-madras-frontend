import type { Metadata } from 'next';
import type { PublishedSeo } from '@/types/content';

/** Page metadata from the CMS "Search and sharing" section. Empty fields keep the page's own values. */
export function contentMetadata(seo: PublishedSeo | null, fallback: Metadata = {}): Metadata {
  if (!seo) return fallback;
  const title = seo.title || fallback.title;
  const description = seo.description || fallback.description;
  const image = seo.share_image;
  return {
    ...fallback,
    title,
    description,
    ...(seo.hide_from_search && { robots: { index: false, follow: false } }),
    twitter: {
      ...fallback.twitter,
      ...(title && { title }),
      ...(description && { description }),
      ...(image && { card: 'summary_large_image', images: [{ url: image.url, alt: image.alt }] }),
    },
    openGraph: {
      ...fallback.openGraph,
      ...(title && { title }),
      ...(description && { description }),
      ...(image && { images: [{ url: image.url, width: image.width ?? undefined, height: image.height ?? undefined, alt: image.alt }] }),
    },
  };
}
