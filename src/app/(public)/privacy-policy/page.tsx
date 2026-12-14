import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { LegalDocument } from '@/components/sections/legal/LegalDocument';
import { legalNav, privacyContent } from '@/data/legal';

export const metadata: Metadata = { title: 'Privacy Policy' };

/** Privacy Policy. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default function Page() {
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={privacyContent.banner} />
      <LegalDocument content={privacyContent} nav={legalNav} />
    </div>
  );
}
