import { z } from 'zod';
import { eventsContent as design } from '@/data/events';
import type { PublishedPage } from '@/types/content';
import type { ClubEvent, EventPillar, EventsPageSections } from '@/types/events';
import { headingLines, media, paragraphs, plain } from './parts';

/**
 * Turns the CMS page `events` (`content/events.py` in the backend) into the shape the
 * sections draw. Artwork, filters and labels come from the website's code.
 *
 * A section that is not published is absent from the result and must not be drawn. Events
 * are public only while the list section is published, so without it there are none.
 */

const text = z.string();

const sections = z.object({
  intro: z.object({ heading: text, text }),
  pillars: z.object({
    pillars: z.array(z.object({ title: text, subtitle: text, programmes: z.array(z.object({ title: text, description: text, link: text })) })),
  }),
  list: z.object({ empty_message: text }),
});

const pillar = z.enum(['inspire', 'educate', 'engage']);

const event = z.object({
  id: text,
  title: text,
  slug: text,
  kind: text,
  pillar,
  start_date: text,
  end_date: text,
  start_time: text,
  end_time: text,
  reporting_time: text,
  venue: text,
  poster: media,
  fee_type: text,
  member_fee: text,
  non_member_fee: text,
  fee_note: text,
  streaming_link: text,
  registration_link: text,
  notes: z.array(z.object({ text })),
  seo_title: text,
  seo_description: text,
});

const collections = z.object({ events: z.array(event).default([]) });

/** Pillars are always three, in this order. */
const PILLAR_IDS: EventPillar[] = ['inspire', 'educate', 'engage'];

/** "18:00" → "6:00 PM", as the archive writes times. */
export function displayTime(value: string): string | undefined {
  const match = value.match(/^(\d{2}):(\d{2})$/);
  if (!match) return undefined;
  const hours = Number(match[1]);
  return `${hours % 12 || 12}:${match[2]} ${hours < 12 ? 'AM' : 'PM'}`;
}

/** Label of the link on every event strip, as in the archive. */
const CTA_LABEL = design.list.events[0]?.cta.label ?? 'View All Events';

export function eventFromCms(record: z.infer<typeof event>): ClubEvent {
  const optional = (value: string) => value || undefined;
  return {
    id: `event-${record.id}`,
    slug: record.slug,
    kind: record.kind,
    title: record.title,
    date: record.start_date,
    endDate: optional(record.end_date),
    startTime: displayTime(record.start_time) ?? '',
    endTime: displayTime(record.end_time),
    reportingTime: displayTime(record.reporting_time),
    venue: optional(record.venue),
    pillar: record.pillar,
    poster: record.poster
      ? { src: record.poster.url, alt: record.poster.alt || `Poster for ${record.title}`, width: record.poster.width, height: record.poster.height }
      : undefined,
    fee: {
      type: record.fee_type,
      member: Number(record.member_fee || 0),
      nonMember: Number(record.non_member_fee || 0),
      note: optional(record.fee_note),
    },
    streamingLink: optional(record.streaming_link),
    registrationHref: optional(record.registration_link),
    notes: record.notes.length ? record.notes.map((note) => note.text) : undefined,
    cta: { label: CTA_LABEL, href: `/events/${record.slug}` },
    seoTitle: optional(record.seo_title),
    seoDescription: optional(record.seo_description),
  };
}

/** Drafts in a preview may be unfinished: those without a date or address are left out. */
export function eventsFromCms(page: PublishedPage): EventsPageSections {
  const cms = sections.partial().parse(page.sections);
  const records = collections.parse(page.collections).events;
  const result: EventsPageSections = { banner: design.banner };

  if (cms.intro) {
    result.intro = {
      ...design.intro,
      heading: plain(cms.intro.heading),
      headingLines: headingLines(cms.intro.heading, 'outline-highlight'),
      paragraphs: paragraphs(cms.intro.text),
    };
  }
  if (cms.pillars) {
    result.pillars = {
      ...design.pillars,
      pillars: cms.pillars.pillars.slice(0, 3).map((p, i) => ({
        id: PILLAR_IDS[i],
        title: p.title,
        subtitle: p.subtitle,
        programmes: p.programmes.map((programme) => ({ title: programme.title, description: programme.description, href: programme.link || undefined })),
      })),
    };
  }
  if (cms.list) {
    const events = records
      .filter((record) => record.start_date && record.slug)
      .map(eventFromCms);
    result.list = { ...design.list, emptyMessage: cms.list.empty_message, events };
  }
  return result;
}
