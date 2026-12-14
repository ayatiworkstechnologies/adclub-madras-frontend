import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { HeadlineList } from '@/components/sections/headline/HeadlineList';
import { headlineContent } from '@/data/headline';

export const metadata: Metadata = {
  title: 'Headline',
  description: 'Headline, the newsletter of the Advertising Club Madras: preview or download every issue.',
};

/** Headline newsletter archive. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default function HeadlinePage() {
  const content = headlineContent;
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      <HeadlineList content={content.headline} />
    </div>
  );
}
