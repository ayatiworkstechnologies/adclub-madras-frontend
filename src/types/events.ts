/**
 * Events calendar ("Ad 'Clubbin' Calendar") content contracts.
 *
 * Local data today, the CMS later. Every artwork piece (banner, billboard,
 * panel background, torn strips, paper tag, pin) is an image in
 * `public/images/events/` so designers can swap them without code.
 */

import type { PageBannerContent } from './about';
import type { HeadingLine, ImageAsset, LinkItem } from './homepage';

/** The three programme pillars every event belongs to. */
export type EventPillar = 'inspire' | 'educate' | 'engage';

/** "YOUR BILLBOARD TO WHAT'S NEXT." intro with the billboard illustration. */
export interface EventsIntroSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  paragraphs: string[];
  illustration: ImageAsset;
}

/** One white card inside an open pillar ("MADDYS." + description). */
export interface PillarProgramme {
  title: string;
  description: string;
  /** Page for the programme, when it has one (shown as a header tag link). */
  href?: string;
}

export interface EventsPillar {
  id: EventPillar;
  /** "01 - Inspire" */
  title: string;
  subtitle: string;
  programmes: PillarProgramme[];
}

export interface EventsPillarsSection {
  sectionId: string;
  heading: string;
  /** Swirl drawn across each ink panel. */
  background: ImageAsset;
  /** Sunburst drawn inside every programme card, behind its text. */
  cardBackground: ImageAsset;
  pillars: EventsPillar[];
}

/** Entry fee as the CMS stores it; amounts in rupees. */
export interface EventFee {
  type: 'free' | 'paid' | 'general' | (string & {});
  member: number;
  nonMember: number;
  /** Free-text fee from the CMS ("Rupees Thousand Five Hundred only"), shown instead of the amounts. */
  note?: string;
}

export interface ClubEvent {
  id: string;
  /** URL slug: the event's detail page is `/events/{slug}`. */
  slug: string;
  /** Kind of event, written on the paper tag ("Special Talk"). */
  kind: string;
  title: string;
  /** ISO date, `YYYY-MM-DD`. */
  date: string;
  /** Last day of an event over several days. */
  endDate?: string;
  /** Display times, e.g. "6:00 PM". */
  startTime: string;
  endTime?: string;
  reportingTime?: string;
  venue?: string;
  pillar: EventPillar;
  /** Event poster (any aspect; shown contained inside the torn frame). */
  poster?: ImageAsset;
  fee?: EventFee;
  /** Recording or live-stream URL. */
  streamingLink?: string;
  /** Registration page while registrations are open; the detail page shows "N/A" without it. */
  registrationHref?: string;
  /** Extra information lines (rules, eligibility…). */
  notes?: string[];
  cta: LinkItem;
  /** Search and sharing overrides from the CMS. */
  seoTitle?: string;
  seoDescription?: string;
}

export type EventFilter = 'all' | 'upcoming' | EventPillar;

export interface EventsListSection {
  sectionId: string;
  heading: string;
  filters: { id: EventFilter; label: string }[];
  pageSize: number;
  /** Green torn band behind every event. */
  strip: ImageAsset;
  /** Yellow band each strip fades to on hover/focus. */
  hoverStrip: ImageAsset;
  tagPaper: ImageAsset;
  pin: ImageAsset;
  emptyMessage: string;
  events: ClubEvent[];
}

export interface EventsPageContent {
  banner: PageBannerContent;
  intro: EventsIntroSection;
  pillars: EventsPillarsSection;
  list: EventsListSection;
}

/** The page as drawn. From the CMS, a section that is not published is absent; without
 * the list, no event is public. The banner stays in code. */
export type EventsPageSections = Pick<EventsPageContent, 'banner'> & Partial<Omit<EventsPageContent, 'banner'>>;

/** Shared artwork and labels for every event detail page (`/events/{slug}`). */
export interface EventDetailContent {
  /** "Creativity Comes Alive." banner above every event. */
  banner: PageBannerContent;
  back: LinkItem;
  /** Yellow wave band drawn behind the poster and details. */
  wave: ImageAsset;
  /** Torn green frame around the poster (its centre is transparent). */
  posterFrame: ImageAsset;
  /** Mascot sticker lying in the bottom-right corner. */
  mascot: ImageAsset;
  /** Text shown in the frame when an event has no poster. */
  noPosterLabel: string;
}
