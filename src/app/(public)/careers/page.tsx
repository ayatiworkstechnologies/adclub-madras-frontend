import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { CareersBoard } from '@/components/sections/careers/CareersBoard';
import { careersContent } from '@/data/careers';

export const metadata: Metadata = {
  title: 'Careers & Job Opportunities',
  description:
    'Share openings for creative, media, marketing, strategy, and brand communication roles with The Advertising Club Madras network.',
};

/** Careers. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default function CareersPage() {
  const content = careersContent;
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      <CareersBoard content={content.careers} />
    </div>
  );
}
