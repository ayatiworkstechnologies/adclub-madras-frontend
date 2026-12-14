import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { LegalDocument } from '@/components/sections/legal/LegalDocument';
import { legalNav, refundContent } from '@/data/legal';

export const metadata: Metadata = { title: 'Refund and Cancellation' };

/** Refund and Cancellation. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default function Page() {
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={refundContent.banner} />
      <LegalDocument content={refundContent} nav={legalNav} />
    </div>
  );
}
