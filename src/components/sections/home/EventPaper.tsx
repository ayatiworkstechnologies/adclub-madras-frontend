import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { formatTicketDateRange } from '@/lib/utils/events';
import { cn } from '@/lib/utils/cn';
import type { EventItem, ImageAsset } from '@/types/homepage';
import { LABEL_TEXT, PAPERS, PIN, artboardBox, type LabelPlacement, type PaperKey, type PaperSlot } from './upcoming-events-artwork';

const hinges = (placement: LabelPlacement) => {
  const left = parseFloat(placement.left);
  return { c0: `${Math.max(left - 2, 4)}%`, c1: `${Math.min(left + parseFloat(placement.width) + 2, 96)}%` };
};

/** One event paper with flight, flutter, idle, and settled-hover transform layers. */
export function EventPaper({ event, slot, label, pushpin }: { event: EventItem; slot: PaperSlot; label: ImageAsset; pushpin: ImageAsset }) {
  const date = formatTicketDateRange(event.startDate, event.endDate);
  const box = artboardBox(slot.desktop.x, slot.desktop.y, slot.desktop.width, slot.desktop.anchor);
  const compact = PAPERS[slot.paper];
  const wide = PAPERS[slot.desktop.paper];
  const h = hinges(slot.label);
  const hLg = hinges(slot.desktop.label);
  const vars = {
    '--ep-top': box.top, '--ep-left': 'left' in box ? box.left : 'auto', '--ep-right': 'right' in box ? box.right : 'auto', '--ep-w': box.width, '--ep-z': slot.z,
    '--ep-aspect': `${compact.width} / ${compact.height}`, '--ep-aspect-lg': `${wide.width} / ${wide.height}`,
    '--ep-lx': slot.label.left, '--ep-ly': slot.label.top, '--ep-lw': slot.label.width,
    '--ep-lx-lg': slot.desktop.label.left, '--ep-ly-lg': slot.desktop.label.top, '--ep-lw-lg': slot.desktop.label.width,
    '--ep-c0': h.c0, '--ep-c1': h.c1, '--ep-c0-lg': hLg.c0, '--ep-c1-lg': hLg.c1,
  } as CSSProperties;
  return (
    <li data-ep-slot style={vars} className={cn('group/slot pointer-events-auto relative w-[88%] max-w-[24rem] even:justify-self-end sm:w-full sm:max-w-none sm:even:mt-14 lg:even:mt-0', 'lg:absolute lg:mt-0 lg:max-w-none lg:left-(--ep-left) lg:right-(--ep-right) lg:top-(--ep-top) lg:z-(--ep-z) lg:w-(--ep-w)', 'data-[settled=true]:has-[:hover]:z-30 lg:data-[settled=true]:has-[:hover]:z-30 has-[:focus-visible]:z-30 lg:has-[:focus-visible]:z-30')}>
      <div data-ep-flight className="relative [perspective:1600px] md:[perspective:1200px]">
        <div aria-hidden data-ep-shadow className="pointer-events-none absolute inset-0 opacity-0"><PaperImage compact={slot.paper} wide={slot.desktop.paper} className="blur-[6px] brightness-0" /></div>
        <div data-ep-flutter data-anim-hide className="relative"><div data-ep-idle className="relative [perspective:1200px]"><div data-ep-hover className={cn('relative transition-[translate,scale,rotate,filter] duration-500 ease-(--ease-out-expo)', 'motion-safe:group-data-[settled=true]/slot:group-hover/slot:-translate-y-1.5 motion-safe:group-data-[settled=true]/slot:group-hover/slot:scale-[1.02]', 'group-data-[settled=true]/slot:group-hover/slot:drop-shadow-[0_14px_14px_rgba(23,23,23,0.22)]', 'group-has-[:focus-visible]/slot:-translate-y-1.5 group-has-[:focus-visible]/slot:scale-[1.02]')}>
          <div data-ep-hover-air className="relative">
            <article className={cn('relative aspect-(--ep-aspect) lg:aspect-(--ep-aspect-lg)', '[--c0:var(--ep-c0)] [--c1:var(--ep-c1)] lg:[--c0:var(--ep-c0-lg)] lg:[--c1:var(--ep-c1-lg)]', 'motion-safe:group-data-[settled=true]/slot:group-hover/slot:animate-[paper-flutter_0.9s_ease-out]')}>
              <div className="pointer-events-none absolute inset-0 [clip-path:inset(0_calc(100%-var(--c1))_0_var(--c0))]"><PaperImage compact={slot.paper} wide={slot.desktop.paper} /></div>
              <div data-ep-flap="left" className="pointer-events-none absolute inset-0 origin-[var(--c0)_50%] [clip-path:inset(0_calc(100%-var(--c0)-0.5%)_0_0)]"><PaperImage compact={slot.paper} wide={slot.desktop.paper} /></div>
              <div data-ep-flap="right" className="pointer-events-none absolute inset-0 origin-[var(--c1)_50%] [clip-path:inset(0_0_0_calc(var(--c1)-0.5%))]"><PaperImage compact={slot.paper} wide={slot.desktop.paper} /></div>
              {/* Soft cast shadow that deepens as the cream label floats toward the viewer. */}
              <div aria-hidden data-ep-label-shadow className="pointer-events-none absolute left-(--ep-lx) top-(--ep-ly) aspect-[186/130.54] w-(--ep-lw) opacity-0 lg:left-(--ep-lx-lg) lg:top-(--ep-ly-lg) lg:w-(--ep-lw-lg)">
                <Image src={label.src} alt="" fill sizes="(min-width: 1024px) 13vw, (min-width: 640px) 26vw, 48vw" className="blur-[7px] brightness-0" />
              </div>
              <div data-ep-label className="@container absolute z-10 left-(--ep-lx) top-(--ep-ly) aspect-[186/130.54] w-(--ep-lw) origin-center will-change-transform lg:left-(--ep-lx-lg) lg:top-(--ep-ly-lg) lg:w-(--ep-lw-lg)">
                <Image src={label.src} alt="" fill sizes="(min-width: 1024px) 13vw, (min-width: 640px) 26vw, 48vw" className="pointer-events-none" />
                {event.href && <Link href={event.href} tabIndex={-1} aria-hidden className="absolute inset-0" />}
                <h3 className="absolute inset-x-0 text-center font-poster font-normal normal-case not-italic leading-[1.025] tracking-[0.01em] text-ink" style={{ top: LABEL_TEXT.titleTop, fontSize: LABEL_TEXT.titleSize }}>{event.title}</h3>
                <p className="absolute inset-x-0 text-center font-display font-medium leading-[1.03] tracking-[0.06em] text-ink" style={{ top: LABEL_TEXT.dateTop, fontSize: LABEL_TEXT.dateSize }}><time dateTime={event.endDate ? `${event.startDate}/${event.endDate}` : event.startDate}>{date}</time></p>
                <Image aria-hidden src={pushpin.src} alt="" width={pushpin.width} height={pushpin.height} className="pointer-events-none absolute h-auto" style={PIN} />
              </div>
              {event.href && <Link href={event.href} aria-label={`${event.title}, ${date}: event details`} className="absolute inset-0 focus-visible:outline-offset-4" />}
            </article>
          </div>
        </div></div></div>
      </div>
    </li>
  );
}

function PaperImage({ compact, wide, className }: { compact: PaperKey; wide: PaperKey; className?: string }) {
  const a = PAPERS[compact]; const b = PAPERS[wide]; const sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 48vw, 90vw';
  return <><Image src={a.src} alt="" fill sizes={sizes} className={cn('pointer-events-none', a === b ? '' : 'lg:hidden', className)} />{a !== b && <Image src={b.src} alt="" fill sizes={sizes} className={cn('pointer-events-none hidden lg:block', className)} />}</>;
}
