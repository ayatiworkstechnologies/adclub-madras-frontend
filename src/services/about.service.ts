import { cacheLife, cacheTag } from 'next/cache';
import { z } from 'zod';
import { aboutContent } from '@/data/about';
import type { AboutPageContent } from '@/types/about';

/**
 * About Us content service.
 *
 * Serves the typed local data in `src/data/about.ts`. When `CMS_API_URL` is
 * set it fetches `GET {CMS_API_URL}/pages/about` (endpoint to be confirmed with
 * the backend team), validates it and falls back to the local content if the
 * CMS is unreachable or the payload is malformed. Components only ever see
 * `AboutPageContent`, so this is the only file that changes when the CMS is live.
 *
 * Cache invalidation: the CMS publish hook should call `revalidateTag('about-page')`.
 */

const CMS_API_URL = process.env.CMS_API_URL;

const image = z.object({
  src: z.string().min(1),
  alt: z.string(),
  width: z.number().positive(),
  height: z.number().positive(),
});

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

const committeeMember = z.object({ name: z.string().min(1), detail: z.string().min(1).optional() });

const aboutSchema = z.object({
  banner: z.object({
    eyebrow: z.string(),
    headingLines: z.array(z.string().min(1)).min(1),
    tagline: z.string(),
    breadcrumbs: z.array(z.object({ label: z.string().min(1), href: z.string().optional() })).min(1),
    image: z.object({ src: z.string().min(1), alt: z.string(), width: z.number().int().positive(), height: z.number().int().positive() }),
  }),
  navItems: z.array(z.object({ label: z.string().min(1), sectionId: z.string().regex(/^[a-z0-9-]+$/) })).min(1),
  legacy: z.object({
    sectionId: z.string().min(1),
    heading: z.string().min(1),
    headingLines,
    highlightedWord: z.string(),
    paragraphs: z.array(z.string().min(1)).min(1),
    photo: image,
    benefits: z.array(z.object({ highlight: z.string(), text: z.string() })),
    contact: z.object({
      text: z.string(),
      emailLabel: z.string(),
      email: z.email(),
      phones: z.array(z.object({ label: z.string().min(1), dial: z.string().regex(/^\+?\d+$/) })),
    }),
  }),
  journey: z.object({
    sectionId: z.string().min(1),
    heading: z.string().min(1),
    headingLines,
    highlightedWord: z.string(),
    intro: z.string(),
    milestones: z.array(
      z.object({
        id: z.string().min(1),
        year: z.string().regex(/^\d{4}$/),
        description: z.string().min(1),
        displayOrder: z.number(),
      }),
    ),
    statement: z.string(),
  }),
  pastPresidents: z.object({
    sectionId: z.string().min(1),
    heading: z.string().min(1),
    highlightedWord: z.string().min(1),
    countLabel: z.string().min(1),
    presidents: z.array(z.object({
      id: z.string().min(1), name: z.string().min(1), organisation: z.string().min(1), imageUrl: z.string().min(1).optional(), imageAlt: z.string(),
      tenureStart: z.number().int(), tenureEnd: z.number().int(), displayOrder: z.number().int(), isPublished: z.boolean(),
    })),
  }),
  executiveCommittee: z.object({
    sectionId: z.string().min(1),
    heading: z.string().min(1),
    highlightedWord: z.string().min(1),
    subheading: z.string(),
    defaultYearId: z.string(),
    years: z.array(z.object({
      id: z.string().min(1),
      officeBearers: z.array(committeeMember.extend({ role: z.string().min(1) })),
      members: z.array(committeeMember),
      exOfficio: z.array(committeeMember),
      coOpted: z.array(committeeMember),
      advisors: z.array(committeeMember),
    })).min(1),
  }),
  facilities: z.object({
    sectionId: z.string().min(1),
    heading: z.string().min(1),
    highlightedWord: z.string().min(1),
    title: z.string().min(1),
    intro: z.array(z.string().min(1)),
    whyChoose: z.object({ heading: z.string().min(1), tagline: z.string(), features: z.array(z.object({ title: z.string().min(1), description: z.string() })) }),
    amenities: z.object({ heading: z.string().min(1), intro: z.string(), items: z.array(z.string().min(1)) }),
    tariff: z.object({
      heading: z.string().min(1),
      columns: z.tuple([z.string(), z.string(), z.string()]),
      rows: z.array(z.object({ label: z.string().min(1), member: z.string(), nonMember: z.string() })),
    }),
    terms: z.object({ heading: z.string().min(1), items: z.array(z.string().min(1)) }),
    contact: z.object({ eyebrow: z.string(), heading: z.string().min(1), description: z.string(), phone: z.string().min(1), email: z.string().email() }),
  }),
  legendaryJourney: z.object({
    sectionId: z.string().min(1),
    heading: z.string().min(1),
    highlightedWord: z.string().min(1),
    intro: z.string(),
    moments: z.array(z.object({
      id: z.string().min(1), label: z.string().min(1), outline: z.string(), solid: z.string(), caption: z.string().optional(), description: z.string(),
    })).min(1),
  }),
}) satisfies z.ZodType<AboutPageContent>;

async function fetchFromCms<T>(path: string, schema: z.ZodType<T>, fallback: T): Promise<T> {
  if (!CMS_API_URL) return fallback;
  try {
    const res = await fetch(`${CMS_API_URL}${path}`, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`CMS responded ${res.status}`);
    const parsed = schema.safeParse(await res.json());
    if (!parsed.success) throw new Error(`CMS payload invalid: ${parsed.error.message}`);
    return parsed.data;
  } catch (error) {
    console.warn(`[about.service] ${path}: using local content.`, error);
    return fallback;
  }
}

export async function getAboutPageContent(): Promise<AboutPageContent> {
  'use cache';
  cacheTag('about-page');
  cacheLife('hours');
  const content = await fetchFromCms('/pages/about', aboutSchema, aboutContent);
  // The CMS may send milestones in any order; the timeline always plays by displayOrder.
  const milestones = [...content.journey.milestones].sort((a, b) => a.displayOrder - b.displayOrder);
  const presidents = [...content.pastPresidents.presidents].filter((president) => president.isPublished).sort((a, b) => a.displayOrder - b.displayOrder);
  return { ...content, journey: { ...content.journey, milestones }, pastPresidents: { ...content.pastPresidents, presidents } };
}
