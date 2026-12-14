import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { PressList } from '@/components/sections/press/PressList';
import { pressContent } from '@/data/press';

export const metadata: Metadata = {
  title: 'Press Release',
  description: 'News coverage of the Advertising Club Madras: elections, the Maddys and more, from the industry press.',
};

/** Press Release. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default function PressPage() {
  const content = pressContent;
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      <PressList content={content.list} />
    </div>
  );
}
