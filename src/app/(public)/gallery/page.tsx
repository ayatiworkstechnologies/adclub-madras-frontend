import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { GalleryGrid } from '@/components/sections/gallery/GalleryGrid';
import { galleryContent } from '@/data/gallery';

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'A glimpse of our events: photos from the talks, awards, workshops and community moments of the Advertising Club Madras.',
};

/** Gallery. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default function GalleryPage() {
  const content = galleryContent;
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      <GalleryGrid content={content.grid} />
    </div>
  );
}
