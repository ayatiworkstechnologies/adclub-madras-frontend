'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ChevronLeft, X } from 'lucide-react';
import type { GalleryAlbumRecord, GalleryDetailContent } from '@/types/gallery';
import { chipDate } from './gallery-format';

/**
 * Album page: Back button, the album facts (date chip, title, host, venue,
 * description) and every photo in a torn ivory frame (4 / 3 / 2 columns).
 * A photo opens the lightbox: arrow keys or buttons step through, Esc closes.
 */
export function GalleryDetail({ album, content }: { album: GalleryAlbumRecord; content: GalleryDetailContent }) {
  const [open, setOpen] = useState<number | null>(null);
  const count = album.photos.length;

  return (
    <article aria-labelledby="album-title" className="about-frame pb-16 pt-8 lg:pb-[calc(var(--dp)*100)] lg:pt-[calc(var(--dp)*42)]">
      <Link
        href={content.back.href}
        className="inline-flex items-center gap-3 border border-ink bg-[#fbf3df]/60 px-4 py-2.5 font-display text-[0.95rem] font-bold leading-none text-ink transition-colors hover:bg-yellow lg:gap-[calc(var(--dp)*14)] lg:px-[calc(var(--dp)*18)] lg:py-[calc(var(--dp)*14)] lg:text-[max(13px,calc(var(--dp)*16))]"
      >
        <ChevronLeft aria-hidden size={18} strokeWidth={2} />
        {content.back.label}
      </Link>

      <header className="mt-8 max-w-[60rem] lg:mt-[calc(var(--dp)*40)] lg:max-w-[calc(var(--dp)*960)]">
        <p className="w-fit bg-ink px-2 py-1.5 font-display text-[0.75rem] font-bold leading-none text-ivory lg:text-[max(11px,calc(var(--dp)*12))]">
          <time dateTime={album.date}>{chipDate(album.date)}</time>
        </p>
        <h1 id="album-title" className="mt-4 font-poster text-[clamp(1.75rem,6vw,2.5rem)] font-normal not-italic normal-case leading-[1.15] text-ink lg:mt-[calc(var(--dp)*18)] lg:text-[calc(var(--dp)*40)]">
          {album.title}
        </h1>
        <dl className="mt-4 space-y-1.5 font-display text-[0.975rem] leading-snug text-ink lg:mt-[calc(var(--dp)*18)] lg:text-[max(13px,calc(var(--dp)*16))]">
          {album.hostedBy && (
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-bold">Hosted by:</dt>
              <dd className="font-medium">{album.company ? `${album.hostedBy}, ${album.company}` : album.hostedBy}</dd>
            </div>
          )}
          {album.venue && (
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-bold">Venue:</dt>
              <dd className="font-medium">{album.venue}</dd>
            </div>
          )}
          {count > 0 && (
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-bold">Photos:</dt>
              <dd className="font-bold text-[#168961]">{count}</dd>
            </div>
          )}
        </dl>

        {album.description.length > 0 && (
          <div className="mt-6 space-y-2 border-t border-ink/20 pt-5 font-display text-[0.95rem] font-medium leading-normal text-[#333] lg:mt-[calc(var(--dp)*26)] lg:text-[max(13px,calc(var(--dp)*15.5))]">
            {album.descriptionTitle && <h2 className="font-display text-[1.05rem] font-bold not-italic normal-case text-ink">{album.descriptionTitle}</h2>}
            {album.description.map((paragraph, i) => (
              <p key={i} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        )}
      </header>

      {count ? (
        <ul aria-label="Photos" className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:mt-[calc(var(--dp)*56)] lg:grid-cols-4 lg:gap-x-[calc(var(--dp)*28)] lg:gap-y-[calc(var(--dp)*28)]">
          {album.photos.map((src, i) => (
            <li key={src + i}>
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Open photo ${i + 1} of ${count}`}
                className="group relative block aspect-[229/161] w-full transition-transform duration-300 hover:-rotate-1 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
              >
                <span className="absolute inset-[6%] overflow-hidden bg-ink/10">
                  <Image src={src} alt="" fill sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, 45vw" className="object-cover" />
                </span>
                <Image src={content.photoFrame.src} alt="" fill sizes="(min-width: 1024px) 22vw, 45vw" className="pointer-events-none" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="mt-10 py-10 text-center font-display text-[1.0625rem] font-medium text-[#333]">
          {content.emptyMessage}
        </p>
      )}

      {open !== null && <Lightbox photos={album.photos} title={album.title} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </article>
  );
}

/** Full-screen viewer on a native modal `<dialog>` (focus trap and Esc for free). */
function Lightbox({
  photos,
  title,
  index,
  onIndex,
  onClose,
}: {
  photos: string[];
  title: string;
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const count = photos.length;
  const step = useCallback((by: number) => onIndex((index + by + count) % count), [index, count, onIndex]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={`${title}: photo ${index + 1} of ${count}`}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) ref.current?.close();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/95 p-0 text-ivory backdrop:bg-transparent"
    >
      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="truncate font-display text-[0.875rem] font-bold">
            {index + 1} / {count}
          </p>
          <button type="button" aria-label="Close" onClick={() => ref.current?.close()} className="grid size-10 place-items-center rounded-full border border-ivory/40 transition-colors hover:bg-yellow hover:text-ink">
            <X aria-hidden size={20} />
          </button>
        </div>
        <div className="relative min-h-0 flex-1" onClick={() => ref.current?.close()}>
          <Image key={photos[index]} src={photos[index]} alt={`${title}, photo ${index + 1}`} fill sizes="100vw" className="object-contain px-2 sm:px-20" onClick={(e) => e.stopPropagation()} />
        </div>
        {count > 1 && (
          <div className="flex items-center justify-center gap-5 py-4">
            <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className="grid size-11 place-items-center rounded-full bg-yellow text-ink transition-colors hover:bg-ivory">
              <ArrowLeft aria-hidden size={18} />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => step(1)} className="grid size-11 place-items-center rounded-full bg-yellow text-ink transition-colors hover:bg-ivory">
              <ArrowRight aria-hidden size={18} />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
