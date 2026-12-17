import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { formatTicketDateRange } from '@/lib/utils/events';
import { cn } from '@/lib/utils/cn';
import type { EventItem, ImageAsset } from '@/types/homepage';
import { LABEL_TEXT, PAPERS, PIN, artboardBox, type PaperKey, type PaperSlot } from './upcoming-events-artwork';

/** One event ticket: a stationary outer paper and a cream label that can float (see EventPaperFloatAnimation). */
export function EventPaper({ event, slot, label, pushpin }: { event: EventItem; slot: PaperSlot; label: ImageAsset; pushpin: ImageAsset }) {
  const date = formatTicketDateRange(event.startDate, event.endDate);
  const box = artboardBox(slot.desktop.x, slot.desktop.y, slot.desktop.width, slot.desktop.anchor);
  const compact = PAPERS[slot.paper];
  const wide = PAPERS[slot.desktop.paper];
  const vars = {
    '--ep-top': box.top, '--ep-left': 'left' in box ? box.left : 'auto', '--ep-right': 'right' in box ? box.right : 'auto', '--ep-w': box.width, '--ep-z': slot.z,
    '--ep-aspect': `${compact.width} / ${compact.height}`, '--ep-aspect-lg': `${wide.width} / ${wide.height}`,
    '--ep-lx': slot.label.left, '--ep-ly': slot.label.top, '--ep-lw': slot.label.width,
    '--ep-lx-lg': slot.desktop.label.left, '--ep-ly-lg': slot.desktop.label.top, '--ep-lw-lg': slot.desktop.label.width,
  } as CSSProperties;
  return (
    <li data-ep-slot style={vars} className={cn('pointer-events-auto relative w-[88%] max-w-[24rem] even:justify-self-end sm:w-full sm:max-w-none sm:even:mt-14 lg:even:mt-0', 'lg:absolute lg:mt-0 lg:max-w-none lg:left-(--ep-left) lg:right-(--ep-right) lg:top-(--ep-top) lg:z-(--ep-z) lg:w-(--ep-w)', 'has-[:focus-visible]:z-30 lg:has-[:focus-visible]:z-30')}>
      <article className="relative aspect-(--ep-aspect) lg:aspect-(--ep-aspect-lg)">
        {/* Outer green/yellow paper: always stationary. */}
        <div className="pointer-events-none absolute inset-0"><PaperImage compact={slot.paper} wide={slot.desktop.paper} /></div>
        {/* Soft cast shadow that deepens as the cream label floats toward the viewer. */}
        <div aria-hidden data-ep-label-shadow className="pointer-events-none absolute left-(--ep-lx) top-(--ep-ly) aspect-[186/130.54] w-(--ep-lw) opacity-0 lg:left-(--ep-lx-lg) lg:top-(--ep-ly-lg) lg:w-(--ep-lw-lg)">
          <Image src={label.src} alt="" fill sizes="(min-width: 1024px) 13vw, (min-width: 640px) 26vw, 48vw" className="blur-[7px] brightness-0" />
        </div>
        {/* Cream label: the only layer that floats (title and date ride along). */}
        <div data-ep-label className="@container absolute z-10 left-(--ep-lx) top-(--ep-ly) aspect-[186/130.54] w-(--ep-lw) origin-center lg:left-(--ep-lx-lg) lg:top-(--ep-ly-lg) lg:w-(--ep-lw-lg)">
          <Image src={label.src} alt="" fill sizes="(min-width: 1024px) 13vw, (min-width: 640px) 26vw, 48vw" className="pointer-events-none" />
          {/* One line on the paper: labels over 13 characters step down until they fit. */}
          <h3 className="absolute inset-x-0 whitespace-nowrap text-center font-poster font-normal normal-case not-italic leading-[1.025] tracking-[0.01em] text-ink" style={{ top: LABEL_TEXT.titleTop, fontSize: `min(${LABEL_TEXT.titleSize}, ${(145 / Math.max(event.title.length, 1)).toFixed(2)}cqw)` }}>{event.title}</h3>
          <p className="absolute inset-x-0 text-center font-display font-medium leading-[1.03] tracking-[0.06em] text-ink" style={{ top: LABEL_TEXT.dateTop, fontSize: LABEL_TEXT.dateSize }}><time dateTime={event.endDate ? `${event.startDate}/${event.endDate}` : event.startDate}>{date}</time></p>
          <Image aria-hidden src={pushpin.src} alt="" width={pushpin.width} height={pushpin.height} className="pointer-events-none absolute h-auto" style={PIN} />
        </div>
        {event.href && <Link href={event.href} aria-label={`${event.fullTitle ?? event.title}, ${date}: event details`} className="absolute inset-0 z-20 focus-visible:outline-offset-4" />}
      </article>
    </li>
  );
}

function PaperImage({ compact, wide, className }: { compact: PaperKey; wide: PaperKey; className?: string }) {
  const a = PAPERS[compact]; const b = PAPERS[wide]; const sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 48vw, 90vw';
  return <><Image src={a.src} alt="" fill sizes={sizes} className={cn('pointer-events-none', a === b ? '' : 'lg:hidden', className)} />{a !== b && <Image src={b.src} alt="" fill sizes={sizes} className={cn('pointer-events-none hidden lg:block', className)} />}</>;
}
