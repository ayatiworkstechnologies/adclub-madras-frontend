'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AboutHeading } from '@/components/sections/about/AboutHeading';
import { useHeadingReveal } from '@/components/sections/about/useHeadingReveal';
import { MEMBERSHIP_HIGHLIGHT } from '@/components/sections/membership/UnitedByCreativity';
import { Pagination } from '@/components/ui/Pagination';
import type { GalleryAlbumRecord, GalleryGridSection } from '@/types/gallery';

import { chipDate } from './gallery-format';

/**
 * "MOMENTS WORTH FRAMING." heading with the hollow "GALLERY" word and album
 * count, then a grid of green album cards (4 / 3 / 2 / 1 columns) with
 * numbered pagination. `linkPrefix` is put before each album's address: the preview
 * opens drafts in place.
 */
export function GalleryGrid({ content, linkPrefix = '/gallery/' }: { content: GalleryGridSection; linkPrefix?: string }) {
  const ref = useRef<HTMLElement>(null);
  useHeadingReveal(ref);
  const gridRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const titleId = `${content.sectionId}-title`;

  const pageCount = Math.max(1, Math.ceil(content.albums.length / content.pageSize));
  const current = Math.min(page, pageCount);
  const visible = content.albums.slice((current - 1) * content.pageSize, current * content.pageSize);

  const goTo = (next: number) => {
    setPage(next);
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      ref={ref}
      id={content.sectionId}
      data-anim-scope
      aria-labelledby={titleId}
      className="about-frame scroll-mt-24 pb-16 pt-12 lg:pb-[calc(var(--dp)*100)] lg:pt-[calc(var(--dp)*90)]"
    >
      <div className="flex items-end justify-between gap-6">
        <AboutHeading id={titleId} text={content.heading} lines={content.headingLines} shape={MEMBERSHIP_HIGHLIGHT} stackBelow="none" />
        <p
          aria-hidden
          data-heading-extra
          data-anim-hide
          className="outline-text hidden pb-[0.1em] font-poster leading-none tracking-[0.02em] md:block md:text-[clamp(3.5rem,8vw,5.5rem)] lg:text-[calc(var(--dp)*96)] [-webkit-text-stroke-width:1.5px]"
        >
          {content.sideWord}
        </p>
      </div>

      <div data-heading-extra data-anim-hide className="mt-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 lg:mt-[calc(var(--dp)*14)]">
        <p className="max-w-[46rem] font-display text-[1rem] font-medium leading-snug text-[#333] lg:max-w-none lg:text-[max(14px,calc(var(--dp)*17))]">
          {content.description}
        </p>
        <p className="font-display text-[1rem] font-bold text-[#168961] lg:text-[max(14px,calc(var(--dp)*18))]">
          ( {content.albums.length} )<span className="sr-only"> albums</span>
        </p>
      </div>

      <div ref={gridRef} className="relative mt-10 scroll-mt-28 lg:mt-[calc(var(--dp)*44)]">
        {/* Ink corner bracket at the grid's top-left, as in the design. */}
        <span aria-hidden className="pointer-events-none absolute -left-3 -top-3 size-16 border-l-[1.5px] border-t-[1.5px] border-ink lg:-left-[calc(var(--dp)*16)] lg:-top-[calc(var(--dp)*16)] lg:size-[calc(var(--dp)*84)]" />

        {visible.length ? (
          <ul className="relative grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-[calc(var(--dp)*32)] lg:gap-y-[calc(var(--dp)*36)]">
            {visible.map((album) => (
              <AlbumCard key={album.id} album={album} content={content} href={`${linkPrefix}${encodeURIComponent(album.slug)}`} />
            ))}
          </ul>
        ) : (
          <p role="status" className="py-10 text-center font-display text-[1.0625rem] font-medium text-[#333]">
            {content.emptyMessage}
          </p>
        )}
      </div>

      <Pagination label="Gallery pages" current={current} count={pageCount} onChange={goTo} />
    </section>
  );
}

function AlbumCard({ album, content, href }: { album: GalleryAlbumRecord; content: GalleryGridSection; href: string }) {
  const details = [album.hostedBy && `Hosted by: ${album.hostedBy}`, album.venue].filter(Boolean);

  return (
    <li className="group/card flex flex-col bg-green-light p-4 transition-transform duration-300 hover:-translate-y-1 lg:p-[calc(var(--dp)*16)]">
      {/* Cover photo inside the torn ivory frame. */}
      <Link href={href} tabIndex={-1} aria-hidden className="relative block aspect-[229/161] w-full">
        <div className="absolute inset-[6%] overflow-hidden bg-ivory">
          {album.cover ? (
            <Image
              src={album.cover.thumb ?? album.cover.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 22vw, (min-width: 768px) 30vw, (min-width: 640px) 45vw, 90vw"
              className="object-cover transition-transform duration-500 group-hover/card:scale-105"
            />
          ) : (
            <span className="grid size-full place-items-center px-3 text-center font-display text-[0.875rem] font-bold uppercase text-ink/50 lg:text-[max(12px,calc(var(--dp)*14))]">
              {content.noCoverLabel}
            </span>
          )}
        </div>
        <Image src={content.photoFrame.src} alt="" fill sizes="(min-width: 1024px) 22vw, 90vw" className="pointer-events-none" />
      </Link>

      <p className="mt-4 w-fit bg-ivory px-1.5 py-1 font-display text-[0.625rem] font-bold leading-none text-ink lg:mt-[calc(var(--dp)*16)] lg:text-[max(9px,calc(var(--dp)*10))]">
        <time dateTime={album.date}>{chipDate(album.date)}</time>
      </p>
      <h3 className="mt-2.5 line-clamp-3 font-display text-[1rem] font-bold not-italic normal-case leading-snug text-yellow lg:mt-[calc(var(--dp)*10)] lg:text-[max(13px,calc(var(--dp)*16))]">
        {album.title}
      </h3>
      <div className="mt-2 flex-1 space-y-0.5 font-display text-[0.6875rem] font-medium uppercase leading-snug text-ivory/90 lg:mt-[calc(var(--dp)*8)] lg:text-[max(9.5px,calc(var(--dp)*10.5))]">
        {details.map((line, i) => (
          <p key={i} className="line-clamp-2">{line}</p>
        ))}
      </div>

      <Link
        href={href}
        aria-label={`${content.ctaLabel}: ${album.title}`}
        className="group mx-auto mt-5 inline-flex w-[72%] items-center justify-center gap-4 border-2 border-ink bg-yellow px-4 py-2.5 font-display text-[0.875rem] font-bold leading-none text-ink shadow-hard transition-[transform,box-shadow] hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none lg:mt-[calc(var(--dp)*20)] lg:gap-[calc(var(--dp)*20)] lg:py-[calc(var(--dp)*11)] lg:text-[max(12px,calc(var(--dp)*14))]"
      >
        {content.ctaLabel}
        <ArrowUpRight aria-hidden size={16} strokeWidth={2.2} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </li>
  );
}
