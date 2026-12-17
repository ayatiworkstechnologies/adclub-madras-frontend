import { getImageProps } from 'next/image';
import { isDraftFile } from '@/lib/cms/media';
import type { ImageAsset } from '@/types/homepage';

/**
 * The architectural collage, revealed piece by piece.
 *
 * The approved artwork is a single flattened image, so the "layers" are
 * clip-path windows onto identical copies of it (same URL and srcset, so the
 * browser downloads it once). Pieces only animate their clip, never their
 * position, so overlaps are pixel-identical and invisible. Once all pieces
 * are in, the base copy is shown and carries the final state.
 *
 * Positions are percentages of the artwork:
 *  - eye     : Ad Club eye poster, checkerboard, script paper, rear yellow sun
 *  - building: Ripon Building, palms, mid yellow sun, halftone dots
 *  - clapper : film clapperboard
 *  - swoosh  : yellow ground stroke
 */
export const COLLAGE_PIECES = [
  { id: 'swoosh', from: 'inset(84% 100% 0% 0%)', to: 'inset(84% 0% 0% 0%)' },
  { id: 'building', from: 'inset(100% 20% 0% 22%)', to: 'inset(26% 20% 0% 22%)' },
  { id: 'eye', from: 'circle(0% at 74% 40%)', to: 'circle(44% at 74% 40%)' },
  { id: 'clapper', from: 'inset(55% 0% 0% 100%)', to: 'inset(55% 0% 0% 76%)' },
] as const;

export function HeroCollage({ image }: { image: ImageAsset }) {
  const { props } = getImageProps({
    src: image.src,
    alt: image.alt,
    width: image.width,
    height: image.height,
    sizes: '(min-width: 1024px) 69vw, 100vw',
    unoptimized: isDraftFile(image.src),
  });
  // Shared srcset/sizes; only the base image is announced and prioritised.
  const { alt, loading: _loading, ...shared } = props;
  void _loading;

  return (
    <div className="relative" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
      {/* Plain <img> with getImageProps output: still optimised by Next, but lets the pieces share one srcset. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...shared}
        alt={alt}
        loading="eager"
        fetchPriority="high"
        data-collage-base
        data-anim-hide
        className="absolute inset-0 h-full w-full select-none"
      />
      {COLLAGE_PIECES.map((piece) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={piece.id}
          {...shared}
          alt=""
          aria-hidden
          loading="eager"
          data-collage-piece={piece.id}
          className="absolute inset-0 hidden h-full w-full select-none opacity-0 lg:block"
        />
      ))}
    </div>
  );
}
