import type { Metadata } from 'next';
import { getSiteSettings } from '@/services/settings.service';

/**
 * The website's public address, from `SITE_URL`. Until the production domain is confirmed it is
 * unset: pages then carry no canonical address, and robots.txt names no sitemap.
 */
export const SITE_URL = process.env.SITE_URL?.replace(/\/+$/, '') || undefined;

/** Public pages that are always on the website. Event and album pages are added from the CMS. */
export const SITE_PAGES = [
  '/',
  '/about',
  '/events',
  '/gallery',
  '/membership',
  '/careers',
  '/press',
  '/headline',
  '/contact',
  '/pgda/2026-2027',
  '/privacy-policy',
  '/terms',
  '/refund-cancellation',
] as const;

/** Never indexed: the CMS, previews, sign-in, the member area and the API. */
// robots.txt rules match by prefix: '/member' alone would also block the public /membership page.
export const PRIVATE_PATHS = ['/admin', '/cms-preview', '/member$', '/member/', '/login', '/set-password', '/api/'];

/**
 * Completes a public page's metadata. Next.js replaces a layout's `openGraph` and `twitter` as a
 * whole when a page sets its own, so each page gets here: its own title and description for
 * sharing, the default share image from Site Settings when it has none, and its canonical
 * address once `SITE_URL` is set (the root layout makes it absolute).
 */
export async function publicMetadata(path: string, metadata: Metadata): Promise<Metadata> {
  const { seo, name } = await getSiteSettings();
  const title = plainTitle(metadata.title) ?? name;
  const description = metadata.description ?? seo?.description ?? undefined;
  const fallback = seo?.share_image;
  const images = shareImages(metadata.openGraph?.images ?? (fallback ? [{ url: fallback.url, width: fallback.width ?? undefined, height: fallback.height ?? undefined, alt: fallback.alt }] : undefined));
  const twitterImages = shareImages(metadata.twitter?.images) ?? images;
  return {
    ...metadata,
    openGraph: { type: 'website', siteName: name, locale: 'en_IN', title, ...(description && { description }), ...metadata.openGraph, ...(images && { images }) },
    twitter: { card: images ? 'summary_large_image' : 'summary', title, ...(description && { description }), ...metadata.twitter, ...(twitterImages && { images: twitterImages }) },
    ...(SITE_URL && { alternates: { ...metadata.alternates, canonical: path } }),
  };
}

type Images = NonNullable<NonNullable<Metadata['openGraph']>['images']> | NonNullable<NonNullable<Metadata['twitter']>['images']>;

/**
 * Link previews use each CMS image's `share` copy: the web copy itself for PNG and JPEG, and a
 * JPEG of the same size for WebP, which some sites that read previews cannot show.
 */
export function shareImageUrl(url: string): string {
  return url.replace(/(\/media\/[0-9a-f]{32})\/web$/, '$1/share');
}

function shareImages<T extends Images>(images: T | undefined): T | undefined {
  if (images === undefined) return undefined;
  const one = (image: unknown) =>
    typeof image === 'string' ? shareImageUrl(image)
    : image && typeof image === 'object' && 'url' in image && typeof image.url === 'string' ? { ...image, url: shareImageUrl(image.url) }
    : image;
  return (Array.isArray(images) ? images.map(one) : one(images)) as T;
}

function plainTitle(title: Metadata['title']): string | undefined {
  if (!title) return undefined;
  if (typeof title === 'string') return title;
  return 'absolute' in title ? title.absolute : 'default' in title ? title.default : undefined;
}
