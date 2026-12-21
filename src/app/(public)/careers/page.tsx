import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { CareersBoard } from '@/components/sections/careers/CareersBoard';
import { contentMetadata } from '@/lib/cms/metadata';
import { getCareersPage } from '@/services/careers.service';
import { publicMetadata } from '@/lib/seo/site';

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/careers', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  return contentMetadata((await getCareersPage()).seo, {
    title: 'Careers & Job Opportunities',
    description:
      'Share openings for creative, media, marketing, strategy, and brand communication roles with The Advertising Club Madras network.',
  });
}

/** Careers. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. From the CMS when it is on. */
export default async function CareersPage() {
  const { content } = await getCareersPage();
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      {content.careers && <CareersBoard content={content.careers} />}
    </div>
  );
}
