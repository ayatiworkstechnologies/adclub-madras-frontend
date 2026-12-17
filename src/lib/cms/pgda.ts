import { z } from 'zod';
import { pgdamContent as design } from '@/data/pgdam';
import type { PublishedPage } from '@/types/content';
import type { PgdaPageSections } from '@/types/pgda';
import { headingLines, media, paragraphs, pictureFromCms, plain } from './parts';

/**
 * Turns the CMS page `pgda` (`content/pgda.py` in the backend) into the shape the sections
 * draw. The artwork, the menu and the form's fields come from the website's code.
 *
 * A section that is not published is absent from the result and must not be drawn. The same
 * goes for a curriculum without modules and a faculty slider without mentors.
 */

const text = z.string();

const sections = z.object({
  hero: z.object({ heading: text, intro: text, primary_label: text, primary_link: text, secondary_label: text, secondary_link: text, portrait: media }),
  stats: z.object({ stats: z.array(z.object({ value: text, label: text })) }),
  about: z.object({ heading: text, text, features: z.array(z.object({ icon: media, title: text, text })), note_first: text, note_second: text }),
  industry: z.object({ heading: text, text, photo: media }),
  batch: z.object({ heading: text, facts: z.array(z.object({ value: text, title: text, text })) }),
  execution: z.object({ heading: text, text, photo: media }),
  curriculum: z.object({ heading: text, text, note: text }),
  faculty: z.object({ heading: text, text }),
  audience: z.object({ heading: text, text, groups: z.array(z.object({ title: text, text })) }),
  admissions: z.object({
    heading: text,
    text,
    enquiry_label: text,
    phone: text,
    form_title: text,
    profile_label: text,
    profiles: z.array(z.object({ label: text })),
    submit_label: text,
  }),
});

const collections = z.object({
  highlights: z.array(z.object({ title: text, text, picture: media })).default([]),
  modules: z.array(z.object({ title: text, text, topics: z.array(z.object({ text })) })).default([]),
  mentors: z.array(z.object({ id: text, name: text, role: text, module: text, photo: media })).default([]),
});

const heading = (value: string) => ({
  heading: plain(value),
  lines: headingLines(value, 'outline-highlight').map((line) => line.segments.map((part) => (part.emphasis ? { text: part.text, outline: true } : { text: part.text }))),
});

/** `draft` accepts unfinished content, for the preview. Published content must be complete, or this throws. */
export function pgdaFromCms(page: PublishedPage, { draft = false } = {}): PgdaPageSections {
  const cms = sections.partial().parse(page.sections);
  const { highlights, modules, mentors } = collections.parse(page.collections);
  const { hero, about, industry, batch, execution, curriculum, faculty, audience, admissions } = cms;

  // Without its section, a link within the page leads nowhere.
  const anchors = new Map<string, boolean>([
    ['#about', !!about],
    ['#curriculum', !!curriculum && modules.length > 0],
    ['#faculty', !!faculty && mentors.length > 0],
    ['#who-should-attend', !!audience],
    ['#admissions', !!admissions],
  ]);
  const works = ({ href }: { href: string }) => href !== '' && (anchors.get(href) ?? true);
  const button = (label: string, href: string) => (works({ href }) ? { label, href } : undefined);

  const content: PgdaPageSections = { nav: { links: design.nav.links.filter(works), cta: button(design.nav.cta.label, design.nav.cta.href) } };

  if (hero) {
    content.hero = {
      ...heading(hero.heading),
      intro: hero.intro,
      primaryCta: button(hero.primary_label, hero.primary_link),
      secondaryCta: button(hero.secondary_label, hero.secondary_link),
      portrait: pictureFromCms(hero.portrait, design.hero.portrait, draft),
    };
  }
  if (cms.stats) content.stats = cms.stats.stats;
  if (about) {
    content.about = {
      ...heading(about.heading),
      body: paragraphs(about.text),
      note: [about.note_first, about.note_second],
      features: about.features.map(({ icon, ...feature }) => ({ ...feature, icon: pictureFromCms(icon, { width: 40, height: 40 }, draft).src })),
    };
  }
  if (industry) content.industry = { ...heading(industry.heading), body: industry.text, image: pictureFromCms(industry.photo, design.industry.image, draft) };
  if (batch) {
    content.batch = {
      ...heading(batch.heading),
      facts: batch.facts,
      pillars: highlights.map(({ picture, ...pillar }) => ({ ...pillar, ...(picture && { image: pictureFromCms(picture, picture, draft) }) })),
    };
  }
  if (execution) content.execution = { ...heading(execution.heading), body: execution.text, image: pictureFromCms(execution.photo, design.execution.image, draft) };
  if (curriculum && modules.length > 0) {
    content.curriculum = {
      ...heading(curriculum.heading),
      body: curriculum.text,
      note: curriculum.note,
      modules: modules.map((m) => ({ ...m, topics: m.topics.map((topic) => topic.text) })),
    };
  }
  if (faculty && mentors.length > 0) {
    content.faculty = {
      ...heading(faculty.heading),
      body: faculty.text,
      // The card adds the full stop.
      people: mentors.map(({ photo, role, ...mentor }) => ({ ...mentor, role: role.replace(/\.$/, ''), ...(photo && { photo: photo.url }) })),
    };
  }
  if (audience) content.audience = { ...heading(audience.heading), body: audience.text, groups: audience.groups };
  if (admissions) {
    content.admissions = {
      ...heading(admissions.heading),
      body: admissions.text,
      enquiryLabel: admissions.enquiry_label,
      phone: { label: admissions.phone, href: `tel:${admissions.phone.replace(/[^\d+]/g, '')}` },
      form: {
        title: admissions.form_title,
        profileLabel: admissions.profile_label,
        profiles: admissions.profiles.map((profile) => profile.label),
        submit: admissions.submit_label,
      },
    };
  }
  return content;
}
