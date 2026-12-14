import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { ContactSection } from '@/components/sections/contact/ContactSection';
import { contactContent } from '@/data/contact';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Secretariat office, address and enquiries: The Advertising Club Madras, 57, Bazullah Road, T. Nagar, Chennai – 600 017.',
};

/** Contact. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default function ContactPage() {
  const content = contactContent;
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      <ContactSection content={content.contact} />
    </div>
  );
}
