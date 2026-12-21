import { z } from 'zod';
import { homepageContent as design } from '@/data/homepage';
import type { PublishedPage } from '@/types/content';
import type { HeadingEmphasis, HomepageSections } from '@/types/homepage';
import { headingLines, highlighted, media, paragraphs, pictureFromCms, plain, type PictureFile } from './parts';

/**
 * Turns the CMS homepage (`content/homepage.py` in the backend) into the shape the
 * sections draw. Copy, links and photographs come from the CMS; artwork, lettering and
 * layout details come from the approved design in `src/data/homepage.ts`.
 *
 * A section that is not published is absent from the result and must not be drawn.
 */

const text = z.string();

const sections = z.object({
  hero: z.object({ heading: text, description: text, collage: media }),
  heartbeat: z.object({
    heading: text,
    description: text,
    editorial_text: text,
    button_label: text,
    button_link: text,
    cards: z.array(z.object({ title: text, subtitle: text, icon: media })),
    outline_text: text,
  }),
  'advertising-dna': z.object({ heading: text, text, photo: media, caption: text }),
  maddys: z.object({ heading: text, text, button_label: text, button_link: text, pencil: media }),
  education: z.object({ heading: text, statement: text, text, photo: media, button_label: text, button_link: text }),
  'industry-growth': z.object({
    heading: text,
    text,
    button_label: text,
    button_link: text,
    caption: text,
    programmes: z.array(z.object({ title: text, photo: media, link: text })),
  }),
  membership: z.object({
    heading: text,
    text,
    motto: text,
    statement: text,
    photo: media,
    button_label: text,
    button_link: text,
    second_button_label: text,
    second_button_link: text,
  }),
  'upcoming-events': z.object({
    heading: text,
    // Absent from content saved before the field existed; the API then gives its default.
    recent_heading: text.optional(),
    description: text,
    button_label: text,
    button_link: text,
    empty_message: text,
  }),
  gallery: z.object({ heading: text, description: text, button_label: text, button_link: text }),
});

/**
 * `draft` accepts unfinished content, for the preview. Published content must be
 * complete; anything else throws, so that a broken page never replaces a good one.
 */
export function homepageFromCms(page: PublishedPage, { draft = false } = {}): HomepageSections {
  const cms = sections.partial().parse(page.sections);

  const picture = (file: PictureFile, size: { width: number; height: number }) => pictureFromCms(file, size, draft);
  const button = (label: string, href: string) => ({ label, href: href || '#' });
  const heading = (value: string, emphasis: HeadingEmphasis = 'outline-highlight') => ({
    headingText: plain(value),
    headingLines: headingLines(value, emphasis),
  });

  const content: HomepageSections = {};
  const { hero, heartbeat, maddys, education, membership, gallery } = cms;
  const dna = cms['advertising-dna'];
  const industry = cms['industry-growth'];
  const events = cms['upcoming-events'];

  if (hero) {
    const { headingText, headingLines: lines } = heading(hero.heading, 'outline-tab');
    content.hero = {
      headingText,
      // The design sets the fourth line smaller.
      headingLines: lines.map((line, i) => (i === 3 ? { ...line, size: 'md' } : line)),
      highlightedWords: [highlighted(hero.heading)],
      description: hero.description,
      artwork: { ...design.hero.artwork, collage: picture(hero.collage, design.hero.artwork.collage) },
    };
  }

  if (heartbeat) {
    content.heartbeat = {
      ...heading(heartbeat.heading, 'outline-tab'),
      highlightedWords: [highlighted(heartbeat.heading)],
      description: heartbeat.description,
      editorialText: heartbeat.editorial_text,
      cta: button(heartbeat.button_label, heartbeat.button_link),
      highlightCards: heartbeat.cards.map((card) => ({ title: card.title, subtitle: card.subtitle, icon: picture(card.icon, { width: 360, height: 360 }) })),
      decorativeText: { ...design.heartbeat.decorativeText, text: heartbeat.outline_text },
      artwork: design.heartbeat.artwork,
    };
  }

  if (dna || maddys) {
    const story = design.advertisingStory;
    content.advertisingStory = { decorativeAssets: story.decorativeAssets };
    if (dna) {
      content.advertisingStory.advertisingDna = {
        ...story.advertisingDna,
        ...heading(dna.heading),
        highlightedWords: [highlighted(dna.heading)],
        paragraphs: paragraphs(dna.text),
        primaryImage: picture(dna.photo, story.advertisingDna.primaryImage),
        handwrittenCaption: dna.caption,
      };
    }
    if (maddys) {
      content.advertisingStory.maddys = {
        ...story.maddys,
        ...heading(maddys.heading),
        highlightedWords: [highlighted(maddys.heading)],
        paragraphs: paragraphs(maddys.text),
        cta: button(maddys.button_label, maddys.button_link),
        pencilImage: picture(maddys.pencil, story.maddys.pencilImage),
      };
    }
  }

  if (education) {
    const { alt, ...programmeImage } = picture(education.photo, design.education.programmeImage);
    content.education = {
      ...design.education,
      ...heading(education.heading),
      highlightedWord: highlighted(education.heading),
      supportingStatement: education.statement,
      paragraphs: paragraphs(education.text),
      programmeImage,
      imageAlt: alt,
      ctaLabel: education.button_label,
      ctaUrl: education.button_link || '#',
    };
  }

  if (industry) {
    content.industryGrowth = {
      ...design.industryGrowth,
      ...heading(industry.heading),
      highlightedWord: highlighted(industry.heading),
      description: industry.text,
      ctaLabel: industry.button_label,
      ctaUrl: industry.button_link || '#',
      decorativeCaption: industry.caption,
      programmes: industry.programmes.map((programme, i) => {
        const photo = picture(programme.photo, { width: 170, height: 131 });
        return { id: `programme-${i + 1}`, title: programme.title, imageUrl: photo.src, imageAlt: photo.alt, ...(programme.link && { linkUrl: programme.link }) };
      }),
    };
  }

  if (membership) {
    const { src, ...photo } = picture(membership.photo, design.membership.decorativeIllustration);
    content.membership = {
      ...design.membership,
      ...heading(membership.heading),
      highlightedWord: highlighted(membership.heading),
      artworkHeading: membership.motto,
      supportingStatement: membership.statement,
      paragraphs: paragraphs(membership.text),
      decorativeIllustration: { imageUrl: src, ...photo },
      primaryCta: button(membership.button_label, membership.button_link),
      secondaryCta: button(membership.second_button_label, membership.second_button_link),
    };
  }

  // Until the Events and Gallery collections exist, their records come from the design.
  if (events) {
    content.upcomingEvents = {
      ...design.upcomingEvents,
      heading: plain(events.heading),
      headingLines: headingLines(events.heading, 'outline-highlight'),
      highlightedWord: highlighted(events.heading),
      recentHeading: events.recent_heading
        ? {
            heading: plain(events.recent_heading),
            headingLines: headingLines(events.recent_heading, 'outline-highlight'),
            highlightedWord: highlighted(events.recent_heading),
          }
        : undefined,
      description: events.description,
      emptyMessage: events.empty_message,
      ctaLabel: events.button_label,
      ctaUrl: events.button_link || '#',
    };
  }

  if (gallery) {
    content.gallery = {
      ...design.gallery,
      heading: plain(gallery.heading),
      headingLines: headingLines(gallery.heading, 'outline-highlight'),
      highlightedWord: highlighted(gallery.heading),
      description: gallery.description,
      ctaLabel: gallery.button_label,
      ctaUrl: gallery.button_link || '#',
    };
  }

  return content;
}
