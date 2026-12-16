import type { GalleryDetailContent, GalleryPageContent } from '@/types/gallery';
import { GALLERY_ARCHIVE } from './gallery-archive';

/** Gallery artwork (banner, mobile banner) lives in `public/images/gallery/`. */
const IMG = '/images/gallery';
const HOME = '/images/home/gallery';

const banner: GalleryPageContent['banner'] = {
  eyebrow: 'Gallery',
  headingLines: ['A Glimpse of', 'Our Events.'],
  tagline: 'special moments from\nAdclub Madras.',
  breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Gallery' }],
  image: { src: `${IMG}/gallery-banner.png`, alt: '', width: 1440, height: 600 },
  mobileImage: { src: `${IMG}/gallery-mob.png`, alt: '', width: 420, height: 600 },
};

const photoFrame = { src: `${HOME}/frame-landscape-a.png`, alt: '', width: 229, height: 161 };

export const galleryContent: GalleryPageContent = {
  banner,
  grid: {
    sectionId: 'moments',
    heading: 'Moments Worth Framing.',
    headingLines: [
      { segments: [{ text: 'MOMENTS' }, { text: 'WORTH', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'FRAMING.' }] },
    ],
    description: 'Explore the creativity, connections and unforgettable memories that bring the Ad Club Madras community to life.',
    sideWord: 'GALLERY',
    photoFrame,
    noCoverLabel: 'No Image Available',
    ctaLabel: 'View Details',
    pageSize: 12,
    emptyMessage: 'No albums yet. Check back after our next event.',
    albums: GALLERY_ARCHIVE,
  },
};

export const galleryDetailContent: GalleryDetailContent = {
  banner: { ...banner, breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Gallery', href: '/gallery' }] },
  back: { label: 'Back', href: '/gallery#moments' },
  emptyMessage: 'Photos from this event are coming soon.',
  countLabel: 'Pictures',
  pageSize: 20,
};

/** Looks an album up by its page slug. */
export const getAlbumBySlug = (slug: string) => GALLERY_ARCHIVE.find((album) => album.slug === slug);
