'use client';

import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react';
import { pageWindow } from '@/components/ui/Pagination';
import { cn } from '@/lib/utils/cn';

/** The mouse must rest this long on a photo, so crossing the grid to reach the page numbers doesn't open one. */
const HOVER_DELAY = 220;
/** Thumbnails under the large photo; the last one becomes "+N More". */
const STRIP = 5;

const ROUND = 'grid size-11 shrink-0 place-items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 lg:size-[max(40px,calc(var(--dp)*46))]';
const PREV = cn(ROUND, 'border-ink text-yellow enabled:hover:bg-ink');
const NEXT = cn(ROUND, 'border-ink bg-ink text-yellow enabled:hover:bg-yellow enabled:hover:text-ink');

/**
 * Torn green photo panel with two views in the same space:
 *  - grid: 4 × 5 photos with numbered pages;
 *  - viewer: one large photo, arrows and a thumbnail strip.
 * Resting the mouse on a photo opens the viewer and leaving the panel brings the
 * grid back. Touch and keyboard open it with a tap / Enter and return with the
 * "All photos" button or Esc.
 *
 * Only the photos on screen load: one grid page of small copies (`thumbs`), and in the
 * viewer the large photo with its strip. Large albums stay light.
 */
export function AlbumPhotos({ photos, thumbs = photos, title, pageSize }: { photos: string[]; thumbs?: string[]; title: string; pageSize: number }) {
  const filterId = `${useId().replace(/[^a-zA-Z0-9]/g, '')}-torn`;
  const [page, setPage] = useState(1);
  const [active, setActive] = useState(0);
  const [viewing, setViewing] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const grid = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLDivElement>(null);
  /** Set when the view is switched by click, tap or key (not hover): focus follows to the new view. */
  const moveFocus = useRef(false);

  const count = photos.length;
  const pages = Math.ceil(count / pageSize);
  const offset = (page - 1) * pageSize;

  const cancelHover = () => window.clearTimeout(timer.current);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const open = (i: number) => {
    cancelHover();
    setActive(i);
    setViewing(true);
  };
  const close = () => {
    cancelHover();
    setViewing(false);
  };
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const target = viewing ? viewer.current : grid.current?.querySelector<HTMLElement>(`[data-photo="${active}"]`);
    target?.focus({ preventScroll: true });
  }, [viewing, active]);

  const step = (by: number) => setActive((i) => (i + by + count) % count);

  const onTileEnter = (event: PointerEvent, i: number) => {
    if (event.pointerType !== 'mouse') return;
    cancelHover();
    timer.current = window.setTimeout(() => open(i), HOVER_DELAY);
  };

  /** Click / Enter / tap: open and move focus into the viewer. */
  const openFocused = (i: number) => {
    moveFocus.current = true;
    open(i);
  };
  const closeFocused = () => {
    moveFocus.current = true;
    // Land on the grid page that holds the photo just viewed.
    setPage(Math.floor(active / pageSize) + 1);
    close();
  };

  // Keep the current photo in the middle of the strip, except at either end.
  const start = Math.max(0, Math.min(active - Math.floor(STRIP / 2), count - STRIP));
  const strip = thumbs.slice(start, start + STRIP);
  const more = count - (start + STRIP) + 1;

  return (
    <section
      aria-label="Photos"
      onPointerLeave={(event) => event.pointerType === 'mouse' && close()}
      className="relative isolate -mx-[clamp(20px,5.556vw,80px)] mt-10 grid px-5 py-9 sm:px-10 lg:mx-0 lg:mt-0 lg:px-[calc(var(--dp)*44)] lg:py-[calc(var(--dp)*44)]"
    >
      <svg aria-hidden className="absolute size-0">
        <filter id={filterId} x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="16" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div aria-hidden className="absolute -inset-x-2 inset-y-0 -z-10 bg-[#1f8a66] lg:inset-x-0" style={{ filter: `url(#${filterId})` }}>
        <div className="paper-texture absolute inset-0 opacity-40 mix-blend-multiply" />
      </div>

      {/* Grid view */}
      <div
        ref={grid}
        className={cn('col-start-1 row-start-1 flex min-w-0 flex-col justify-between gap-8 transition-opacity duration-300 lg:gap-[calc(var(--dp)*32)]', viewing && 'invisible opacity-0')}
      >
        <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-4 lg:gap-x-[calc(var(--dp)*14)] lg:gap-y-[calc(var(--dp)*20)]">
          {thumbs.slice(offset, offset + pageSize).map((src, i) => (
            <li key={`${offset + i}-${src}`}>
              <button
                type="button"
                data-photo={offset + i}
                aria-label={`View photo ${offset + i + 1} of ${count}`}
                onPointerEnter={(event) => onTileEnter(event, offset + i)}
                onPointerLeave={cancelHover}
                onClick={() => openFocused(offset + i)}
                className="block w-full bg-[#4aa585]/60 p-[6%] transition-colors hover:bg-yellow focus-visible:bg-yellow"
              >
                <span className="relative block aspect-[125/96] bg-white">
                  <Image src={src} alt="" fill sizes="(min-width: 1024px) 160px, (min-width: 640px) 23vw, 30vw" className="object-contain" />
                </span>
              </button>
            </li>
          ))}
        </ul>

        {pages > 1 && (
          <nav aria-label="Photo pages" className="flex items-center justify-center gap-5 lg:gap-[calc(var(--dp)*34)]">
            <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)} className={PREV}>
              <ArrowLeft aria-hidden size={18} />
            </button>
            <ol className="flex items-center gap-2 lg:gap-[calc(var(--dp)*12)]">
              {pageWindow(page, pages).map((n, i) =>
                n === null ? (
                  <li key={`gap-${i}`} aria-hidden className="font-display text-[0.8rem] font-bold text-ivory">
                    …
                  </li>
                ) : (
                  <li key={n}>
                    <button
                      type="button"
                      aria-label={`Page ${n}`}
                      aria-current={n === page ? 'page' : undefined}
                      onClick={() => setPage(n)}
                      className={cn(
                        'grid size-7 place-items-center border font-display text-[0.8rem] font-bold leading-none transition-colors',
                        n === page ? 'border-ink bg-ink text-yellow' : 'border-ink/60 text-ivory hover:bg-yellow hover:text-ink',
                      )}
                    >
                      {n}
                    </button>
                  </li>
                ),
              )}
            </ol>
            <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => setPage(page + 1)} className={NEXT}>
              <ArrowRight aria-hidden size={18} />
            </button>
          </nav>
        )}
      </div>

      {/* Viewer: sticky, so it stays in sight when a photo low in the grid is opened. */}
      <div
        ref={viewer}
        role="group"
        aria-label={`${title}: photo ${active + 1} of ${count}`}
        tabIndex={-1}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') step(1);
          if (event.key === 'ArrowLeft') step(-1);
          if (event.key === 'Escape') closeFocused();
        }}
        className={cn(
          'sticky top-24 col-start-1 row-start-1 min-w-0 self-start outline-none transition-opacity duration-300 focus-visible:shadow-none focus-visible:outline-none',
          !viewing && 'invisible opacity-0',
        )}
      >
        <div className="relative aspect-[213/178] bg-white">
          {viewing && <Image key={photos[active]} src={photos[active]} alt={`${title}, photo ${active + 1}`} fill sizes="(min-width: 1024px) 620px, 100vw" className="object-contain" />}
        </div>

        {count > 1 && (
          <>
            <div className="mt-6 flex items-center justify-center gap-16 lg:mt-[calc(var(--dp)*32)] lg:gap-[calc(var(--dp)*120)]">
              <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={PREV}>
                <ArrowLeft aria-hidden size={18} />
              </button>
              <button type="button" aria-label="Next photo" onClick={() => step(1)} className={NEXT}>
                <ArrowRight aria-hidden size={18} />
              </button>
            </div>
            <ul className="mt-6 grid grid-cols-5 gap-2 sm:gap-3 lg:mt-[calc(var(--dp)*32)] lg:gap-[calc(var(--dp)*14)]">
              {strip.map((src, i) => {
                const n = start + i;
                const isMore = i === STRIP - 1 && more > 1;
                return (
                  <li key={`${n}-${src}`}>
                    <button
                      type="button"
                      aria-label={isMore ? `${more} more photos` : `Photo ${n + 1}`}
                      aria-current={n === active ? 'true' : undefined}
                      onClick={() => setActive(n)}
                      className="group relative block aspect-square w-full overflow-hidden bg-white"
                    >
                      {viewing && <Image src={src} alt="" fill sizes="120px" className="object-contain" />}
                      {n !== active && <span aria-hidden className={cn('absolute inset-0 transition-colors', isMore ? 'bg-[#12553f]/75 group-hover:bg-[#12553f]/60' : 'bg-[#1f8a66]/65 group-hover:bg-[#1f8a66]/20')} />}
                      {isMore && (
                        <span className="absolute inset-0 grid place-content-center font-display text-[0.9rem] font-bold leading-tight text-ivory lg:text-[max(13px,calc(var(--dp)*18))]">
                          +{more}
                          <br />
                          More
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {/* Mouse users just leave the panel; touch and keyboard need a way back. */}
        <button
          type="button"
          onClick={closeFocused}
          className="mx-auto mt-6 hidden items-center gap-2 border border-ivory/70 px-4 py-2.5 font-display text-[0.9rem] font-bold leading-none text-ivory pointer-coarse:flex"
        >
          <LayoutGrid aria-hidden size={16} />
          All photos
        </button>
      </div>
    </section>
  );
}
