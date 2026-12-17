import { z } from 'zod';
import { membershipContent as design } from '@/data/membership';
import type { PublishedPage } from '@/types/content';
import type { MembershipPageSections } from '@/types/membership';
import { headingLines, media, paragraphs, pictureFromCms, plain, type PictureFile } from './parts';

/**
 * Turns the CMS page `membership` (`content/membership.py` in the backend) into the shape the
 * sections draw. Bubble and ticket artwork, laurels, lettering and motion come from the
 * website's code; benefits take their bubble from their place (01 black … 04 charcoal).
 *
 * A section that is not published is absent from the result and must not be drawn.
 */

const text = z.string();

const sections = z.object({
  banner: z.object({ eyebrow: text, heading: text, tagline: text, image: media, mobile_image: media }),
  'united-by-creativity': z.object({ heading: text, text }),
  'why-become-a-member': z.object({ heading: text, quote: text, benefits: z.array(z.object({ title: text, description: text, icon: media })) }),
  'membership-fees': z.object({
    heading: text,
    period: text,
    tiers: z.array(z.object({ highlight: text, label: text, fee: text, gst_rate: text, eligibility: text })),
    button_label: text,
    button_link: text,
  }),
});

/** `draft` accepts unfinished content, for the preview. Published content must be complete. */
export function membershipFromCms(page: PublishedPage, { draft = false } = {}): MembershipPageSections {
  const cms = sections.partial().parse(page.sections);
  const picture = (file: PictureFile, size: { width: number; height: number }) => pictureFromCms(file, size, draft);
  const result: MembershipPageSections = {};
  const banner = cms.banner;
  const intro = cms['united-by-creativity'];
  const benefits = cms['why-become-a-member'];
  const fees = cms['membership-fees'];

  if (banner) {
    result.banner = {
      ...design.banner,
      eyebrow: banner.eyebrow,
      headingLines: banner.heading.split('\n').filter((line) => line.trim()),
      tagline: banner.tagline,
      image: picture(banner.image, design.banner.image),
      mobileImage: picture(banner.mobile_image, design.banner.mobileImage!),
    };
  }
  if (intro) {
    result.intro = {
      ...design.intro,
      heading: plain(intro.heading),
      headingLines: headingLines(intro.heading, 'outline-highlight'),
      paragraphs: paragraphs(intro.text),
    };
  }
  if (benefits) {
    const looks = design.benefits.benefits;
    result.benefits = {
      ...design.benefits,
      heading: plain(benefits.heading),
      headingLines: headingLines(benefits.heading, 'outline-highlight'),
      quote: benefits.quote,
      benefits: benefits.benefits.slice(0, looks.length).map((benefit, i) => ({
        number: String(i + 1).padStart(2, '0'),
        title: benefit.title,
        description: benefit.description,
        tone: looks[i].tone,
        background: looks[i].background,
        icon: picture(benefit.icon, looks[i].icon),
      })),
    };
  }
  if (fees) {
    result.fees = {
      ...design.fees,
      heading: plain(fees.heading),
      headingLines: headingLines(fees.heading, 'outline-highlight'),
      period: fees.period,
      tiers: fees.tiers.map((tier, i) => ({
        id: `${tier.highlight.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'tier'}-${i}`,
        highlight: tier.highlight,
        label: tier.label,
        fee: Number(tier.fee || 0),
        gstRate: Number(tier.gst_rate || 0),
        eligibility: tier.eligibility || undefined,
      })),
      cta: { ...design.fees.cta, label: fees.button_label, href: fees.button_link || '#' },
    };
  }
  return result;
}
