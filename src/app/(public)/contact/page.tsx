import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { ContactSection } from '@/components/sections/contact/ContactSection';
import { contactContent } from '@/data/contact';
import { getSiteSettings } from '@/services/settings.service';
import type { SiteSettings } from '@/types/settings';
import { publicMetadata } from '@/lib/seo/site';

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/contact', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  const { contact } = await getSiteSettings();
  return {
    title: 'Contact Us',
    description: `Secretariat office, address and enquiries: The Advertising Club Madras${contact ? `, ${contact.addressLines.join(' ').replace(/,$/, '')}` : ''}.`,
  };
}

/** The office card: the club's shared contact details, mobile numbers first, as the design lists them. */
function officeFromSettings({ name, contact }: SiteSettings) {
  if (!contact) return undefined;
  const landline = (phone: string) => phone.startsWith('0');
  return {
    name,
    addressLines: contact.addressLines,
    phones: [...contact.phones.filter((p) => !landline(p)), ...contact.phones.filter(landline)].map((p) => p.replace(/^(\d{3}) /, '$1 - ')),
    emails: [...contact.otherEmails, contact.email],
    pan: contact.pan,
    gst: contact.gst,
  };
}

/** Contact. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default async function ContactPage() {
  const content = contactContent;
  const office = officeFromSettings(await getSiteSettings());
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      <ContactSection content={{ ...content.contact, office }} />
    </div>
  );
}
