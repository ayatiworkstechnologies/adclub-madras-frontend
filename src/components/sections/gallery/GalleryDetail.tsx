import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import type { GalleryAlbumRecord, GalleryDetailContent } from '@/types/gallery';
import { cn } from '@/lib/utils/cn';
import { AlbumPhotos } from './AlbumPhotos';

/** Result headings the CMS stores as plain lines ("Men - Single", "No. of Team participated", "MADDYS 2017"). */
const SUBHEADING = /^(?:(?:men|women|mens|womens|singles|doubles)\b[^\d:.]*|no\. of teams? participated|winners?(?: & runners up)?|guests of honour|(?:maddys|thamizh awards) \d{4})$/i;

const lineKind = (line: string) => {
  if (/^[•\s]*winners\s*:?$/i.test(line)) return 'section';
  if (SUBHEADING.test(line) || (line.length < 45 && /:$/.test(line))) return 'subheading';
  return 'text';
};

/**
 * Album page (artboard 1440): the album facts and description on the left, and
 * the torn green photo panel on the right. Below lg the panel follows the text
 * and runs edge to edge.
 */
export function GalleryDetail({ album, content }: { album: GalleryAlbumRecord; content: GalleryDetailContent }) {
  const count = album.photos.length;

  return (
    <article
      aria-labelledby="album-title"
      className={cn(
        'about-frame pb-16 pt-8 lg:pb-[calc(var(--dp)*80)] lg:pt-[calc(var(--dp)*36)]',
        count > 0 && 'lg:grid lg:grid-cols-[minmax(0,1fr)_calc(var(--dp)*700)] lg:items-start lg:gap-x-[calc(var(--dp)*32)]',
      )}
    >
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={content.back.href}
            className="inline-flex items-center gap-3 border border-ink bg-[#fbf3df]/60 px-4 py-2.5 font-display text-[0.95rem] font-bold leading-none text-ink transition-colors hover:bg-yellow lg:gap-[calc(var(--dp)*14)] lg:px-[calc(var(--dp)*18)] lg:py-[calc(var(--dp)*14)] lg:text-[max(13px,calc(var(--dp)*16))]"
          >
            <ChevronLeft aria-hidden size={18} strokeWidth={2} />
            {content.back.label}
          </Link>
          {count > 0 && (
            <p className="bg-ink px-3 py-2 font-display text-[0.9rem] font-bold leading-none tracking-[0.06em] text-yellow lg:text-[max(13px,calc(var(--dp)*16))]">
              {content.countLabel} : ({count})
            </p>
          )}
        </div>

        <h1 id="album-title" className="mt-7 font-poster text-[clamp(1.6rem,6vw,2.1rem)] font-normal not-italic normal-case leading-[1.2] text-ink lg:mt-[calc(var(--dp)*30)] lg:text-[calc(var(--dp)*32)]">
          {album.title}
        </h1>
        <p className="mt-2 font-display text-[0.95rem] font-bold tracking-[0.06em] text-[#168961] lg:mt-[calc(var(--dp)*10)] lg:text-[max(13px,calc(var(--dp)*16))]">
          <time dateTime={album.date}>{album.date}</time>
        </p>

        {album.hostedBy && (
          <p className="mt-5 font-display text-[1.2rem] font-bold leading-snug text-ink lg:mt-[calc(var(--dp)*24)] lg:text-[max(16px,calc(var(--dp)*22))]">
            Hosted by: {album.company ? `${album.hostedBy}, ${album.company}` : album.hostedBy}
          </p>
        )}
        {album.venue && (
          <p className="mt-2 font-display text-[1rem] font-bold leading-snug text-ink lg:mt-[calc(var(--dp)*10)] lg:text-[max(13px,calc(var(--dp)*17))]">{album.venue}</p>
        )}
        {album.event && (
          <p className="mt-2 font-display text-[1rem] font-bold leading-snug text-ink lg:mt-[calc(var(--dp)*10)] lg:text-[max(13px,calc(var(--dp)*17))]">
            Event:{' '}
            <Link href={album.event.href} className="text-[#168961] underline decoration-1 underline-offset-4 hover:text-ink">
              {album.event.title}
            </Link>
          </p>
        )}

        {album.description.length > 0 && (
          <div className="mt-6 font-display text-[0.975rem] font-medium leading-normal text-[#333] lg:mt-[calc(var(--dp)*26)] lg:text-[max(13px,calc(var(--dp)*16))]">
            {album.descriptionTitle && <h2 className="mb-3 font-display text-[1.2em] font-bold not-italic normal-case leading-snug text-ink">{album.descriptionTitle}</h2>}
            {album.description.map((line, i) => {
              const kind = lineKind(line);
              if (kind === 'section')
                return (
                  <h2 key={i} className="mb-2 mt-6 font-display text-[1.35em] font-bold not-italic normal-case leading-snug text-ink first:mt-0">
                    {line}
                  </h2>
                );
              if (kind === 'subheading')
                return (
                  <h3 key={i} className="mb-1 mt-4 font-display text-[1em] font-bold not-italic normal-case leading-snug text-ink first:mt-0">
                    {line}
                  </h3>
                );
              return (
                <p key={i} className="mb-1.5 whitespace-pre-line break-words">
                  {line}
                </p>
              );
            })}
          </div>
        )}
      </div>

      {count > 0 ? (
        <AlbumPhotos photos={album.photos} thumbs={album.thumbs} title={album.title} pageSize={content.pageSize} />
      ) : (
        <p role="status" className="mt-10 py-10 text-center font-display text-[1.0625rem] font-medium text-[#333]">
          {content.emptyMessage}
        </p>
      )}
    </article>
  );
}
