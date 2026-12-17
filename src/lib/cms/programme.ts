import { z } from 'zod';
import type { PublishedPage } from '@/types/content';
import type { ProgrammeContent } from '@/types/programmes';
import { paragraphs } from './parts';

const sections = z.object({ overview: z.object({ title: z.string(), text: z.string() }).optional() });

/** #AdTalks, Sparks and Workshops (`content/programmes.py` in the backend). Null while nothing is published. */
export function programmeFromCms(page: PublishedPage): ProgrammeContent | null {
  const { overview } = sections.parse(page.sections);
  return overview ? { title: overview.title, paragraphs: overview.text ? paragraphs(overview.text) : [] } : null;
}
