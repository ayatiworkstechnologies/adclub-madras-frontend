import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils/cn';
import type { GalleryImage } from '@/types/homepage';
import { FRAMES, slotBox, slotBoxCompact, windowInset, type GallerySlot } from './gallery-artwork';

/**
 * One printed photograph in a torn cream frame (or a finished framed print, see `GalleryImage.framed`).
 *
 * Wrappers (outermost first), so CSS and GSAP never fight over a transform:
 *  - `li[data-gp-slot]`: static placement and stacking order: artboard box on
 *    desktop, the same collage scaled to the panel on tablets, a tilted print
 *    in a two/three-column masonry on phones.
 *  - `[data-gp-enter]`: GSAP entrance (y, rotation, opacity, directional mask).
 *  - `[data-gp-lift]`: CSS hover/focus lift (translate, scale, straighten, shadow).
 *  - the photo inside its window zooms slightly on hover.
 */
export function GalleryPhoto({ image, slot, index }: { image: GalleryImage; slot: GallerySlot; index: number }) {
  const frame = FRAMES[slot.frame];
  const box = slotBox(slot);
  const compact = slotBoxCompact(slot);
  const win = windowInset(slot);
  const vars = {
    '--gp-left': box.left,
    '--gp-top': box.top,
    '--gp-w': box.width,
    '--gp-aspect': box.aspect,
    '--gp-z': slot.z,
    '--gp-tilt': `${slot.tilt}deg`,
    '--gp-pw': frame.phone,
    '--gp-ml': compact.left,
    '--gp-mt': compact.top,
    '--gp-mw': compact.width,
  } as CSSProperties;

  const print = (
    <div
      data-gp-lift
      className={cn(
        'relative aspect-(--gp-aspect) rotate-(--gp-tilt) md:rotate-0',
        'transition-[translate,scale,rotate,filter] duration-500 ease-(--ease-out-expo)',
        'motion-safe:group-hover/gp:-translate-y-3 motion-safe:group-hover/gp:scale-105 group-hover/gp:rotate-0',
        'group-hover/gp:drop-shadow-[0_16px_14px_rgba(8,28,20,0.45)]',
        'motion-safe:group-has-[:focus-visible]/gp:-translate-y-3 motion-safe:group-has-[:focus-visible]/gp:scale-105 group-has-[:focus-visible]/gp:rotate-0',
        'group-has-[:focus-visible]/gp:drop-shadow-[0_16px_14px_rgba(8,28,20,0.45)]',
      )}
    >
      {image.framed ? (
        // Finished print (frame included): centred on the slot at its own size, so the torn edge sits where the design has it.
        <Image
          src={image.imageUrl}
          alt={image.alt}
          width={image.framed.width}
          height={image.framed.height}
          sizes="(min-width: 1024px) 16vw, (min-width: 640px) 32vw, 48vw"
          className="absolute left-1/2 top-1/2 h-auto max-w-none -translate-x-1/2 -translate-y-1/2"
          style={{ width: `${(image.framed.width / (slot.box[2] - slot.box[0])) * 100}%` }}
        />
      ) : (
        <>
        {/* Album photographs are toned like the design's prints, and show their colour on hover. */}
        <div className="absolute overflow-hidden bg-[#fceac8]" style={win}>
          <Image
            src={image.imageUrl}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 16vw, (min-width: 640px) 32vw, 48vw"
            className="object-cover sepia-[0.85] transition-[scale,filter] duration-700 ease-(--ease-out-expo) group-hover/gp:sepia-0 group-has-[:focus-visible]/gp:sepia-0 motion-safe:group-hover/gp:scale-[1.07] motion-safe:group-has-[:focus-visible]/gp:scale-[1.07]"
          />
        </div>
        <Image src={frame.src} alt="" width={frame.width} height={frame.height} sizes="(min-width: 1024px) 16vw, 48vw" className="pointer-events-none absolute inset-0 size-full" />
        </>
      )}
    </div>
  );

  return (
    <li
      data-gp-slot
      style={vars}
      className={cn(
        'group/gp relative z-(--gp-z) [transition:z-index_0s_0.5s] hover:z-30 hover:[transition-delay:0s] has-[:focus-visible]:z-30 has-[:focus-visible]:[transition-delay:0s]',
        // Phones: masonry print (first eight only below 640px). Tablet: scaled collage. Desktop: artboard box.
        'mx-auto mb-3 w-(--gp-pw) break-inside-avoid sm:mb-4',
        index >= 8 && 'max-sm:hidden',
        'md:absolute md:left-(--gp-ml) md:top-(--gp-mt) md:m-0 md:w-(--gp-mw)',
        'lg:left-(--gp-left) lg:top-(--gp-top) lg:w-(--gp-w)',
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
