import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { GalleryGrid } from '@/components/sections/gallery/GalleryGrid';
import { galleryContent } from '@/data/gallery';
import { contentMetadata } from '@/lib/cms/metadata';
import { getGalleryPage } from '@/services/gallery.service';
import { publicMetadata } from '@/lib/seo/site';

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/gallery', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  return contentMetadata((await getGalleryPage()).seo, {
    title: 'Gallery',
    description: 'A glimpse of our events: photos from the talks, awards, workshops and community moments of the Advertising Club Madras.',
  });
}

/** Gallery, from the CMS when it is on. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default async function GalleryPage() {
  const { grid } = await getGalleryPage();
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={galleryContent.banner} />
      {grid && <GalleryGrid content={grid} />}
    </div>
  );
}
