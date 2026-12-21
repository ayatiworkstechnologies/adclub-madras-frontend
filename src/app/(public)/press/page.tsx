import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { PressList } from '@/components/sections/press/PressList';
import { contentMetadata } from '@/lib/cms/metadata';
import { getPressPage } from '@/services/press.service';
import { publicMetadata } from '@/lib/seo/site';

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/press', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  return contentMetadata((await getPressPage()).seo, {
    title: 'Press Release',
    description:
      'News coverage of the Advertising Club Madras: elections, the Maddys and more, from the industry press.',
  });
}

/** Press Release. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. From the CMS when it is on. */
export default async function PressPage() {
  const { content } = await getPressPage();
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      {content.list && <PressList content={content.list} />}
    </div>
  );
}
