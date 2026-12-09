import { cacheLife, cacheTag } from 'next/cache';
import { z } from 'zod';
import { headerContent, homepageContent } from '@/data/homepage';
import { selectFeaturedEvents } from '@/lib/utils/events';
import type { HeaderContent, HomepageContent } from '@/types/homepage';

/**
 * Homepage content service.
 *
 * Today it serves the typed local data in `src/data/homepage.ts`.
 * When `CMS_API_URL` is set (e.g. https://cms.adclubmadras.com/api), it fetches
 * the FastAPI CMS instead, validates the payload and falls back to local data
 * if the CMS is unreachable or returns an unexpected shape. The UI and the
 * animation layer only see `HomepageContent` / `HeaderContent`, so this is the
 * only file that changes when the CMS goes live.
 *
 * Expected endpoints (to be confirmed with the backend team):
 *   GET {CMS_API_URL}/homepage      -> HomepageContent
 *   GET {CMS_API_URL}/site/header   -> HeaderContent
 *
 * Cache invalidation: the CMS publish hook should call `revalidateTag('homepage')`
 * / `revalidateTag('site-header')` through a route handler.
 */

const CMS_API_URL = process.env.CMS_API_URL;

const link = z.object({ label: z.string().min(1), href: z.string().min(1) });
const cta = link.extend({ ariaLabel: z.string().optional() });
const image = z.object({
  src: z.string().min(1),
  alt: z.string(),
  width: z.number().positive(),
  height: z.number().positive(),
});
const editableImage = z.object({
  imageUrl: z.string().min(1),
  alt: z.string(),
  width: z.number().positive(),
  height: z.number().positive(),
});
const lettering = image.extend({ text: z.string() });
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const headingLines = z
  .array(
    z.object({
      segments: z
        .array(z.object({ text: z.string(), emphasis: z.enum(['outline-tab', 'outline-highlight']).optional() }))
        .min(1),
      size: z.enum(['lg', 'md']).optional(),
    }),
  )
  .min(1);

const homepageSchema = z.object({
  hero: z.object({
    headingText: z.string(),
    headingLines,
    highlightedWords: z.array(z.string()),
    description: z.string(),
    artwork: z.object({ collage: image, brushStroke: image }),
    cta: cta.optional(),
  }),
  heartbeat: z.object({
    headingText: z.string(),
    headingLines,
    highlightedWords: z.array(z.string()),
    description: z.string(),
    editorialText: z.string(),
    cta,
    highlightCards: z.array(z.object({ title: z.string(), subtitle: z.string(), icon: image })).min(1),
    decorativeText: z.object({ text: z.string(), filledRatio: z.number().min(0).max(1) }),
    artwork: z.object({
      greenShape: image,
      yellowShape: image,
      starburst: image,
      mascot: image,
      cardTexture: image,
    }),
  }),
  advertisingStory: z.object({
    decorativeAssets: z.object({ greenBand: image }),
    advertisingDna: z.object({
      headingText: z.string(),
      headingLines,
      highlightedWords: z.array(z.string()),
      paragraphs: z.array(z.string()).min(1),
      primaryImage: image,
      secondaryImage: image,
      handwrittenCaption: z.string(),
      mascotImage: image,
      decorativeAssets: z.object({ yellowShape: image }),
    }),
    maddys: z.object({
      headingText: z.string(),
      headingLines,
      highlightedWords: z.array(z.string()),
      paragraphs: z.array(z.string()).min(1),
      cta,
      pencilImage: image,
      mascotImage: image,
      curvedText: z.string(),
    }),
  }),
  education: z.object({
    sectionId: z.string().regex(/^[a-z][\w-]*$/),
    headingText: z.string(),
    headingLines,
    highlightedWord: z.string(),
    supportingStatement: z.string(),
    paragraphs: z.array(z.string()).min(1),
    mascotImage: image,
    programmeImage: image.omit({ alt: true }),
    imageAlt: z.string().min(1),
    decorativeAssets: z.object({
      greenStrip: image,
      photoFrame: image,
      brushStroke: image,
      statementLettering: image.extend({ text: z.string() }).optional(),
    }),
    ctaLabel: z.string().min(1),
    ctaUrl: z.string().min(1),
  }),
  industryGrowth: z.object({
    sectionId: z.string().regex(/^[a-z][\w-]*$/),
    headingText: z.string(),
    headingLines,
    highlightedWord: z.string(),
    description: z.string(),
    ctaLabel: z.string().min(1),
    ctaUrl: z.string().min(1),
    decorativeCaption: z.string(),
    decorativeAssets: z.object({
      greenStrip: image,
      mascot: image,
      dottedPath: image,
      captionLettering: image.extend({ text: z.string() }).optional(),
    }),
    programmes: z
      .array(
        z.object({
          id: z.string().min(1),
          title: z.string().min(1),
          imageUrl: z.string().min(1),
          imageAlt: z.string().min(1),
          linkUrl: z.string().min(1).optional(),
        }),
      )
      .min(1),
  }),
  membership: z.object({
    sectionId: z.string().regex(/^[a-z][\w-]*$/),
    headingText: z.string(),
    headingLines,
    highlightedWord: z.string(),
    artworkHeading: z.string(),
    supportingStatement: z.string(),
    paragraphs: z.array(z.string()).min(1),
    mascotImage: editableImage,
    decorativeIllustration: editableImage,
    decorativeAssets: z.object({
      yellowShape: image,
      photoFrame: image,
      photoMask: image,
      artworkHeadingLettering: lettering.optional(),
      statementLettering: lettering.optional(),
    }),
    primaryCta: cta,
    secondaryCta: cta,
  }),
  upcomingEvents: z.object({
    sectionId: z.string().regex(/^[a-z][\w-]*$/),
    heading: z.string(),
    headingLines,
    highlightedWord: z.string(),
    description: z.string(),
    events: z.array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        slug: z.string().min(1),
        startDate: isoDate,
        endDate: isoDate.optional(),
        category: z.string(),
        location: z.string().optional(),
        href: z.string().min(1).optional(),
        isSample: z.boolean().optional(),
      }),
    ),
    emptyMessage: z.string(),
    ctaLabel: z.string().min(1),
    ctaUrl: z.string().min(1),
    decorativeAssets: z.object({ mascot: image, label: image, pushpin: image }),
  }),
  gallery: z.object({
    sectionId: z.string().regex(/^[a-z][\w-]*$/),
    heading: z.string(),
    headingLines,
    highlightedWord: z.string(),
    description: z.string(),
    images: z.array(
      z.object({
        id: z.string().min(1),
        imageUrl: z.string().min(1),
        alt: z.string(),
        title: z.string(),
        albumId: z.string().optional(),
        href: z.string().min(1).optional(),
        framed: z.object({ width: z.number().positive(), height: z.number().positive() }).optional(),
      }),
    ),
    ctaLabel: z.string().min(1),
    ctaUrl: z.string().min(1),
    decorativeAssets: z.object({ mascot: image }),
  }),
}) satisfies z.ZodType<HomepageContent>;

const headerSchema = z.object({
  logo: z.object({ title: z.string(), href: z.string() }),
  contactCta: cta,
  menuLabel: z.object({ open: z.string(), close: z.string() }),
  primaryLinks: z.array(link).min(1),
  secondaryGroups: z.array(z.object({ title: z.string(), links: z.array(link) })),
  contact: z.object({
    title: z.string(),
    address: z.string(),
    phones: z.array(z.string()),
    email: z.string(),
  }),
  memberCta: cta,
  menuTagline: z.string(),
}) satisfies z.ZodType<HeaderContent>;

async function fetchFromCms<T>(path: string, schema: z.ZodType<T>, fallback: T): Promise<T> {
  if (!CMS_API_URL) return fallback;
  try {
    const res = await fetch(`${CMS_API_URL}${path}`, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`CMS responded ${res.status}`);
    const parsed = schema.safeParse(await res.json());
    if (!parsed.success) throw new Error(`CMS payload invalid: ${parsed.error.message}`);
    return parsed.data;
  } catch (error) {
    console.warn(`[homepage.service] ${path}: using local content.`, error);
    return fallback;
  }
}

export async function getHomepageContent(): Promise<HomepageContent> {
  'use cache';
  cacheTag('homepage');
  cacheLife('hours');
  const content = await fetchFromCms('/homepage', homepageSchema, homepageContent);
  const today = new Date().toISOString().slice(0, 10);
  return {
    ...content,
    upcomingEvents: { ...content.upcomingEvents, events: selectFeaturedEvents(content.upcomingEvents.events, today) },
  };
}

export async function getHeaderContent(): Promise<HeaderContent> {
  'use cache';
  cacheTag('site-header');
  cacheLife('hours');
  return fetchFromCms('/site/header', headerSchema, headerContent);
}
