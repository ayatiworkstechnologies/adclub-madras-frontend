import { z } from 'zod';
import { CLUB_NAME } from '@/lib/constants/nav';
import type { PublishedPage } from '@/types/content';
import type { LinkItem, NavGroup } from '@/types/homepage';
import type { SiteSettings } from '@/types/settings';
import { media } from './parts';

/**
 * Turns the CMS page `settings` (`content/settings.py` in the backend) into the site's shared
 * parts. A section that is not published leaves its parts out: no menu links without the
 * header, no columns without the footer, no address without the contact details. Hidden links
 * are left out. The menu button's words, the logo's link and the club's name for screen readers
 * keep working whatever is published.
 */

const text = z.string();
const link = z.object({ label: text, link: text, visible: z.boolean().default(true) });
const file = z.object({ url: text }).nullable();

const sections = z.object({
  identity: z.object({ name: text, tagline: text, logo: media, favicon: file }),
  header: z.object({
    contact_label: text,
    contact_link: text,
    // Absent from content saved before the button existed; the API fills them in.
    member_label: text.default(''),
    member_link: text.default(''),
    menu_label: text,
    close_label: text,
    links: z.array(link),
    groups: z.array(z.object({ title: text, links: z.array(link) })),
    contact_title: text,
    tagline: text,
  }),
  footer: z.object({
    quick_links_title: text,
    quick_links: z.array(link),
    address_title: text,
    button_label: text,
    button_link: text,
    copyright_year: text,
    legal_links: z.array(z.object({ label: text, link: text })),
    credit: text,
  }),
  contact: z.object({
    address: text,
    phones: z.array(z.object({ number: text })),
    email: text,
    other_emails: z.array(z.object({ address: text })),
    pan: text,
    gst: text,
  }),
  social: z.object({ linkedin: text, instagram: text }),
});

const shown = (links: z.infer<typeof link>[]): LinkItem[] =>
  links.filter((l) => l.visible && l.label && l.link).map((l) => ({ label: l.label, href: l.link }));

/** Drafts have every field too (empty where unfinished), so the preview reads them the same way. */
export function settingsFromCms(page: PublishedPage): SiteSettings {
  const cms = sections.partial().parse(page.sections);
  const { identity, header, footer, contact: details, social } = cms;
  const name = identity?.name || CLUB_NAME;

  const contact = details && {
    addressLines: (details.address ?? '').split('\n').map((line) => line.trim()).filter(Boolean),
    phones: (details.phones ?? []).map((p) => p.number).filter(Boolean),
    email: details.email ?? '',
    otherEmails: (details.other_emails ?? []).map((e) => e.address).filter(Boolean),
    pan: details.pan ?? '',
    gst: details.gst ?? '',
  };
  const groups: NavGroup[] = (header?.groups ?? []).map((g) => ({ title: g.title ?? '', links: shown(g.links ?? []) }));

  return {
    name,
    tagline: identity?.tagline || undefined,
    logo: identity?.logo ? { src: identity.logo.url, alt: name, width: identity.logo.width, height: identity.logo.height } : undefined,
    favicon: identity?.favicon?.url,
    header: {
      logo: { title: `${name}, home`, href: '/' },
      contactCta: header?.contact_label && header.contact_link ? { label: header.contact_label, href: header.contact_link } : undefined,
      memberCta: header?.member_label && header.member_link ? { label: header.member_label, href: header.member_link } : undefined,
      menuLabel: { open: header?.menu_label || 'Menu', close: header?.close_label || 'Close' },
      primaryLinks: shown(header?.links ?? []),
      secondaryGroups: groups,
      contact:
        header && contact
          ? { title: header.contact_title ?? '', address: contact.addressLines.join(' '), phones: contact.phones, email: contact.email }
          : undefined,
      menuTagline: header?.tagline || undefined,
    },
    footer: footer && {
      columns: [{ title: footer.quick_links_title ?? '', links: shown(footer.quick_links ?? []) }, ...groups],
      addressTitle: footer.address_title ?? '',
      button: footer.button_label && footer.button_link ? { label: footer.button_label, href: footer.button_link } : undefined,
      copyrightYear: footer.copyright_year ?? '',
      legalLinks: (footer.legal_links ?? []).filter((l) => l.label && l.link).map((l) => ({ label: l.label, href: l.link })),
      credit: footer.credit ?? '',
    },
    contact,
    social: social && [
      { label: 'LinkedIn', href: social.linkedin || undefined },
      { label: 'Instagram', href: social.instagram || undefined },
    ],
    seo: page.seo,
  };
}
