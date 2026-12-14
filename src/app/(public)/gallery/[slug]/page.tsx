import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageBanner } from '@/components/sections/PageBanner';
import { GalleryDetail } from '@/components/sections/gallery/GalleryDetail';
import { galleryContent, galleryDetailContent, getAlbumBySlug } from '@/data/gallery';

/** One page per album in the archive, prerendered at build time. */
export function generateStaticParams() {
  return galleryContent.grid.albums.map((album) => ({ slug: album.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const album = getAlbumBySlug(decodeURIComponent(slug));
  if (!album) return { title: 'Album not found' };
  return {
    title: album.title,
    description: [album.date, album.hostedBy, album.venue].filter(Boolean).join(' · '),
  };
}

/**
 * Album page. Same paper sheet and `--dp` artboard unit as the other inner pages.
 * The params read sits inside `<Suspense>` so navigations get an instant shell (Cache Components).
 */
export default function AlbumPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={galleryDetailContent.banner} />
      <Suspense fallback={<div aria-hidden className="min-h-[70vh]" />}>
        {params.then(({ slug }) => (
          <AlbumContent slug={decodeURIComponent(slug)} />
        ))}
      </Suspense>
    </div>
  );
}

function AlbumContent({ slug }: { slug: string }) {
  const album = getAlbumBySlug(slug);
  if (!album) notFound();
  return <GalleryDetail album={album} content={galleryDetailContent} />;
}
