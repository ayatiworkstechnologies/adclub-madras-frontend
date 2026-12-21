import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { HeadlineList } from '@/components/sections/headline/HeadlineList';
import { contentMetadata } from '@/lib/cms/metadata';
import { getHeadlinePage } from '@/services/headline.service';
import { publicMetadata } from '@/lib/seo/site';

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/headline', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  return contentMetadata((await getHeadlinePage()).seo, {
    title: 'Headline',
    description:
      'Headline, the newsletter of the Advertising Club Madras: preview or download every issue.',
  });
}

/** Headline newsletter archive. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. From the CMS when it is on. */
export default async function HeadlinePage() {
  const { content } = await getHeadlinePage();
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      {content.headline && <HeadlineList content={content.headline} />}
    </div>
  );
}
