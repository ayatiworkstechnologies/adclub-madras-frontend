import { z } from 'zod';
import { careersContent as design } from '@/data/careers';
import type { PublishedPage } from '@/types/content';
import type { CareersPageSections, JobType } from '@/types/careers';
import { headingLines, media, plain } from './parts';

/**
 * Turns the CMS page `careers` (`content/careers.py` in the backend) into the shape the page
 * draws. The banner, the board's look and the (switched-off) Post a Job form come from the
 * website's code. The board is drawn only when its introduction and its copy are published.
 */

const text = z.string();

const sections = z.object({
  intro: z.object({ heading: text, text }),
  jobs: z.object({ title: text, subtitle: text, empty_title: text, empty_text: text, apply_label: text }),
});

const job = z.object({
  id: text,
  title: text,
  company_name: text,
  location: text,
  job_type: z.enum(['Full Time', 'Part Time', 'Internship']),
  description: text,
  application_email: text,
  website: text,
  logo: media,
});

const collections = z.object({ listings: z.array(job).default([]) });

/** `draft` accepts unfinished listings, for the preview. */
export function careersFromCms(page: PublishedPage, { draft = false } = {}): CareersPageSections {
  const cms = sections.partial().parse(page.sections);
  const listings = draft
    ? z.object({ listings: z.array(job.partial().extend({ id: text })).default([]) }).parse(page.collections).listings
    : collections.parse(page.collections).listings;
  const result: CareersPageSections = { banner: design.banner };
  if (!cms.intro || !cms.jobs) return result;
  result.careers = {
    ...design.careers,
    heading: plain(cms.intro.heading),
    headingLines: headingLines(cms.intro.heading, 'outline-highlight'),
    description: cms.intro.text,
    jobs: {
      title: cms.jobs.title,
      subtitle: cms.jobs.subtitle,
      emptyTitle: cms.jobs.empty_title,
      emptyText: cms.jobs.empty_text,
      applyLabel: cms.jobs.apply_label,
      items: listings.map((listing) => ({
        id: listing.id,
        title: listing.title ?? '',
        companyName: listing.company_name ?? '',
        location: listing.location ?? '',
        jobType: (listing.job_type ?? 'Full Time') as JobType,
        description: listing.description ?? '',
        applicationEmail: listing.application_email ?? '',
        website: listing.website || undefined,
        logo: listing.logo ? { src: listing.logo.url, alt: listing.logo.alt } : undefined,
      })),
    },
  };
  return result;
}
