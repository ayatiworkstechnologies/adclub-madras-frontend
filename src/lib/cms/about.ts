import { z } from 'zod';
import { aboutContent as design } from '@/data/about';
import type { AboutPageSections } from '@/types/about';
import type { PublishedPage } from '@/types/content';
import { headingLines, highlighted, media, paragraphs, pictureFromCms, plain } from './parts';

/**
 * Turns the CMS page `about` (`content/about.py` in the backend) into the shape the sections
 * draw. The banner, lettering, anchors and layout come from the design in `src/data/about.ts`.
 *
 * A section that is not published is absent from the result and must not be drawn. The same
 * goes for a film strip without presidents and a committee section without any year.
 */

const text = z.string();
const line = z.object({ text });
const person = z.object({ name: text, detail: text });

const sections = z.object({
  legacy: z.object({
    heading: text,
    text,
    photo: media,
    benefits: z.array(z.object({ highlight: text, text })),
    contact_text: text,
    email: text,
    phones: z.array(z.object({ number: text })),
  }),
  journey: z.object({ heading: text, intro: text }),
  'past-presidents': z.object({ heading: text, count_label: text }),
  'executive-committee': z.object({ heading: text, subheading: text }),
  facilities: z.object({
    heading: text,
    title: text,
    intro: text,
    why_heading: text,
    why_tagline: text,
    features: z.array(z.object({ title: text, description: text })),
    amenities_heading: text,
    amenities_intro: text,
    amenities: z.array(line),
    tariff_heading: text,
    tariff: z.array(z.object({ label: text, member: text, non_member: text })),
    terms_heading: text,
    terms: z.array(line),
    contact_eyebrow: text,
    contact_heading: text,
    contact_text: text,
    phone: text,
    email: text,
  }),
  'legendary-journey': z.object({
    heading: text,
    intro: text,
    moments: z.array(z.object({ label: text, outline: text, solid: text, caption: text, description: text })),
  }),
});

const collections = z.object({
  milestones: z.array(z.object({ id: text, year: text, description: text })).default([]),
  presidents: z.array(z.object({ id: text, name: text, organisation: text, photo: media, start: text, end: text })).default([]),
  committees: z
    .array(
      z.object({
        id: text,
        term: text,
        office_bearers: z.array(person.extend({ role: text })),
        members: z.array(person),
        ex_officio: z.array(person),
        co_opted: z.array(person),
        advisors: z.array(person),
      }),
    )
    .default([]),
});

const heading = (value: string) => ({ heading: plain(value), headingLines: headingLines(value, 'outline-highlight') });
const named = <T extends { detail: string }>({ detail, ...rest }: T) => ({ ...rest, ...(detail && { detail }) });

/** `draft` accepts unfinished content, for the preview. Published content must be complete, or this throws. */
export function aboutFromCms(page: PublishedPage, { draft = false } = {}): AboutPageSections {
  const cms = sections.partial().parse(page.sections);
  const { milestones, presidents, committees } = collections.parse(page.collections);
  const { legacy, journey, facilities } = cms;
  const past = cms['past-presidents'];
  const committee = cms['executive-committee'];
  const legendary = cms['legendary-journey'];

  const content: AboutPageSections = { banner: design.banner, navItems: [] };

  if (legacy) {
    content.legacy = {
      sectionId: design.legacy.sectionId,
      ...heading(legacy.heading),
      highlightedWord: highlighted(legacy.heading),
      paragraphs: paragraphs(legacy.text),
      photo: pictureFromCms(legacy.photo, design.legacy.photo, draft),
      benefits: legacy.benefits,
      contact: {
        text: legacy.contact_text,
        emailLabel: design.legacy.contact.emailLabel,
        email: legacy.email,
        phones: legacy.phones.map(({ number }) => ({ label: number, dial: number.replace(/[^\d+]/g, '') })),
      },
    };
  }

  if (journey) {
    content.journey = {
      ...design.journey,
      ...heading(journey.heading),
      highlightedWord: highlighted(journey.heading),
      intro: journey.intro,
      milestones: milestones.map(({ id, year, description }, i) => ({ id: `milestone-${id}`, year, description, displayOrder: i + 1 })),
    };
  }

  if (past && presidents.length > 0) {
    content.pastPresidents = {
      sectionId: design.pastPresidents.sectionId,
      ...heading(past.heading),
      countLabel: past.count_label,
      presidents: presidents.map(({ id, name, organisation, photo, start, end }, i) => ({
        id,
        name,
        organisation,
        ...(photo && { imageUrl: photo.url }),
        imageAlt: photo?.alt || `Portrait of ${name}`,
        tenureStart: start,
        tenureEnd: end,
        displayOrder: i + 1,
        isPublished: true,
      })),
    };
  }

  if (committee && committees.length > 0) {
    content.executiveCommittee = {
      sectionId: design.executiveCommittee.sectionId,
      ...heading(committee.heading),
      subheading: committee.subheading,
      defaultYearId: committees[0].id,
      years: committees.map((year) => ({
        id: year.id,
        term: year.term,
        officeBearers: year.office_bearers.map(named),
        members: year.members.map(named),
        exOfficio: year.ex_officio.map(named),
        coOpted: year.co_opted.map(named),
        advisors: year.advisors.map(named),
      })),
    };
  }

  if (facilities) {
    content.facilities = {
      sectionId: design.facilities.sectionId,
      ...heading(facilities.heading),
      title: facilities.title,
      intro: paragraphs(facilities.intro),
      whyChoose: { heading: facilities.why_heading, tagline: facilities.why_tagline, features: facilities.features },
      amenities: { heading: facilities.amenities_heading, intro: facilities.amenities_intro, items: facilities.amenities.map((item) => item.text) },
      tariff: {
        heading: facilities.tariff_heading,
        columns: design.facilities.tariff.columns,
        rows: facilities.tariff.map(({ label, member, non_member }) => ({ label, member, nonMember: non_member })),
      },
      terms: { heading: facilities.terms_heading, items: facilities.terms.map((item) => item.text) },
      contact: {
        eyebrow: facilities.contact_eyebrow,
        heading: facilities.contact_heading,
        description: facilities.contact_text,
        phone: facilities.phone,
        email: facilities.email,
      },
    };
  }

  if (legendary) {
    if (!draft && legendary.moments.length === 0) throw new Error('Published Legendary Journey has no moments');
    const moments = legendary.moments.length > 0 ? legendary.moments : [{ label: '', outline: '', solid: '', caption: '', description: '' }];
    content.legendaryJourney = {
      sectionId: design.legendaryJourney.sectionId,
      ...heading(legendary.heading),
      intro: legendary.intro,
      moments: moments.map(({ caption, ...moment }, i) => ({ id: `moment-${i + 1}`, ...moment, ...(caption && { caption }) })),
    };
  }

  const drawn = [content.legacy, content.journey, content.pastPresidents, content.executiveCommittee, content.facilities, content.legendaryJourney];
  content.navItems = design.navItems.filter((item) => drawn.some((section) => section?.sectionId === item.sectionId));
  return content;
}
