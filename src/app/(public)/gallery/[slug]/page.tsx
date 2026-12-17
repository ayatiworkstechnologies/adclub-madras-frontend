import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageBanner } from '@/components/sections/PageBanner';
import { GalleryDetail } from '@/components/sections/gallery/GalleryDetail';
import { chipDate } from '@/components/sections/gallery/gallery-format';
import { galleryDetailContent } from '@/data/gallery';
import { getAlbumBySlug, getGalleryPage } from '@/services/gallery.service';

/** One page per published album, prerendered at build time. Albums published later render on first visit. */
export async function generateStaticParams() {
  const albums = (await getGalleryPage()).grid?.albums ?? [];
  // Cache Components needs at least one; an unknown address is a 404.
  return albums.length ? albums.map((album) => ({ slug: album.slug })) : [{ slug: 'none' }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const album = await getAlbumBySlug(decodeURIComponent((await params).slug));
  if (!album) return { title: 'Album not found' };
  return {
    title: album.seoTitle ?? album.title,
    description: album.seoDescription ?? [chipDate(album.date), album.hostedBy, album.venue].filter(Boolean).join(' · '),
    ...(album.cover && { openGraph: { images: [{ url: album.cover.src, alt: album.cover.alt }] } }),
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

async function AlbumContent({ slug }: { slug: string }) {
  const album = await getAlbumBySlug(slug);
  if (!album) notFound();
  return <GalleryDetail album={album} content={galleryDetailContent} />;
}
