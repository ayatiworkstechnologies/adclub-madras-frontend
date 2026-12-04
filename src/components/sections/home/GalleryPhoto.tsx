import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils/cn';
import type { GalleryImage } from '@/types/homepage';
import { FRAMES, slotBox, windowInset, type GallerySlot } from './gallery-artwork';

/**
 * One printed photograph in a torn cream frame.
 *
 * Wrappers (outermost first), so CSS and GSAP never fight over a transform:
 *  - `li[data-gp-slot]`: static placement (artboard box on desktop, grid cell
 *    + scrapbook tilt below 1024px) and stacking order.
 *  - `[data-gp-enter]`: GSAP entrance (y, rotation, opacity, directional mask).
 *  - `[data-gp-lift]`: CSS hover/focus lift (translate, scale, straighten, shadow).
 *  - the photo inside its window zooms slightly on hover.
 */
export function GalleryPhoto({ image, slot, index }: { image: GalleryImage; slot: GallerySlot; index: number }) {
  const frame = FRAMES[slot.frame];
  const box = slotBox(slot);
  const win = windowInset(slot);
  const vars = {
    '--gp-left': box.left,
    '--gp-top': box.top,
    '--gp-w': box.width,
    '--gp-aspect': box.aspect,
    '--gp-z': slot.z,
    '--gp-tilt': `${slot.tilt}deg`,
    '--gp-cw': frame.compact,
  } as CSSProperties;

  const print = (
    <div
      data-gp-lift
      className={cn(
        'relative aspect-(--gp-aspect) rotate-(--gp-tilt) lg:rotate-0',
        'transition-[translate,scale,rotate,filter] duration-500 ease-(--ease-out-expo)',
        'motion-safe:group-hover/gp:-translate-y-3 motion-safe:group-hover/gp:scale-105 group-hover/gp:rotate-0',
        'group-hover/gp:drop-shadow-[0_16px_14px_rgba(8,28,20,0.45)]',
        'motion-safe:group-has-[:focus-visible]/gp:-translate-y-3 motion-safe:group-has-[:focus-visible]/gp:scale-105 group-has-[:focus-visible]/gp:rotate-0',
        'group-has-[:focus-visible]/gp:drop-shadow-[0_16px_14px_rgba(8,28,20,0.45)]',
      )}
    >
      <div className="absolute overflow-hidden bg-[#fceac8]" style={win}>
        <Image
          src={image.imageUrl}
          alt={image.alt}
          fill
          sizes="(min-width: 1024px) 16vw, (min-width: 640px) 32vw, 48vw"
          className="object-cover transition-transform duration-700 ease-(--ease-out-expo) motion-safe:group-hover/gp:scale-[1.07] motion-safe:group-has-[:focus-visible]/gp:scale-[1.07]"
        />
      </div>
      <Image src={frame.src} alt="" width={frame.width} height={frame.height} sizes="(min-width: 1024px) 16vw, 48vw" className="pointer-events-none absolute inset-0 size-full" />
    </div>
  );

  return (
    <li
      data-gp-slot
      style={vars}
      className={cn(
        'group/gp relative z-(--gp-z) [transition:z-index_0s_0.5s] hover:z-30 hover:[transition-delay:0s] has-[:focus-visible]:z-30 has-[:focus-visible]:[transition-delay:0s]',
        // Compact scrapbook: prints sized by shape, alternately pushed to the cell edges; phones show the first eight.
        'w-(--gp-cw) justify-self-center',
        index % 2 ? 'max-sm:justify-self-end' : 'max-sm:justify-self-start',
        index >= 8 && 'max-sm:hidden',
        'lg:absolute lg:left-(--gp-left) lg:top-(--gp-top) lg:mt-0 lg:w-(--gp-w)',
      )}
    >
      <div data-gp-enter data-reveal={slot.reveal} data-anim-hide>
        {image.href ? (
          <Link href={image.href} aria-label={image.title} className="block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow">
            {print}
          </Link>
        ) : (
          <figure className="m-0">
            {print}
            <figcaption className="sr-only">{image.title}</figcaption>
          </figure>
        )}
      </div>
    </li>
  );
}
