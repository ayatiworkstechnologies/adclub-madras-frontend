import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { isDraftFile } from '@/lib/cms/media';
import type { ClubEvent, EventDetailContent } from '@/types/events';
import { formatFee, formatTimeRange, splitTitle } from './event-format';

/**
 * Event detail (artboard 1440 × ~550): Back button, the poster in its torn
 * green frame and the event facts on a yellow wave, with the mascot lying in
 * the corner. From 1024px the poster and facts sit side by side at their
 * design positions; below that they stack, poster first.
 */
export function EventDetail({ event, content }: { event: ClubEvent; content: EventDetailContent }) {
  const { label, headline } = splitTitle(event);
  const poster = event.poster;

  const rows: { term: string; value: ReactNode }[] = [
    {
      term: 'Date',
      value: event.endDate ? (
        <><time dateTime={event.date}>{event.date}</time> to <time dateTime={event.endDate}>{event.endDate}</time>.</>
      ) : (
        <><time dateTime={event.date}>{event.date}</time>.</>
      ),
    },
    { term: 'Time', value: formatTimeRange(event) },
    ...(event.reportingTime ? [{ term: 'Reporting Time', value: event.reportingTime }] : []),
    ...(event.venue ? [{ term: 'Venue', value: event.venue }] : []),
    { term: 'Entry Fee', value: formatFee(event.fee) },
    {
      term: 'Registration',
      value: event.registrationHref ? (
        <Link href={event.registrationHref} className="link-underline font-bold text-[#168961]">
          Register now
        </Link>
      ) : (
        'N/A'
      ),
    },
    ...(event.streamingLink
      ? [
          {
            term: 'Watch',
            value: (
              <a href={event.streamingLink} target="_blank" rel="noopener noreferrer" className="link-underline break-all font-bold text-[#168961]">
                Recording / live stream
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ),
          },
        ]
      : []),
  ];

  return (
    <article aria-labelledby="event-title" className="relative isolate overflow-hidden pb-10 pt-8 lg:min-h-[calc(var(--dp)*560)] lg:pb-[calc(var(--dp)*60)] lg:pt-[calc(var(--dp)*42)]">
      {/* Yellow wave: full-bleed band behind the poster and facts (stretched to fill on small screens). */}
      <Image
        src={content.wave.src}
        alt=""
        width={content.wave.width}
        height={content.wave.height}
        sizes="100vw"
        className="pointer-events-none absolute inset-x-0 top-[12%] -z-10 h-[76%] w-full object-fill lg:top-0 lg:h-[calc(var(--dp)*548)]"
      />

      <div className="about-frame relative lg:grid lg:grid-cols-[calc(var(--dp)*138)_calc(var(--dp)*368)_1fr] lg:gap-x-[calc(var(--dp)*0)] lg:items-start">
        <Link
          href={content.back.href}
          className="inline-flex items-center gap-3 border border-ink bg-[#fbf3df]/60 px-4 py-2.5 font-display text-[0.95rem] font-bold leading-none text-ink transition-colors hover:bg-yellow lg:mt-[calc(var(--dp)*6)] lg:w-fit lg:gap-[calc(var(--dp)*14)] lg:px-[calc(var(--dp)*18)] lg:py-[calc(var(--dp)*14)] lg:text-[max(13px,calc(var(--dp)*16))]"
        >
          <ChevronLeft aria-hidden size={18} strokeWidth={2} />
          {content.back.label}
        </Link>

        {/* Poster in its torn frame; the poster is contained so any aspect ratio fits. */}
        <div className="relative mx-auto mt-8 aspect-[380/470] w-[min(100%,22rem)] lg:mx-0 lg:mt-0 lg:w-full">
          <div className="absolute inset-[6.5%] bg-ivory">
            {poster ? (
              <Image src={poster.src} alt={poster.alt} fill sizes="(min-width: 1024px) 24vw, 80vw" priority unoptimized={isDraftFile(poster.src)} className="object-contain" />
            ) : (
              <p className="grid size-full place-items-center px-4 text-center font-display text-[0.95rem] font-bold uppercase text-ink/50 lg:text-[max(13px,calc(var(--dp)*16))]">
                {content.noPosterLabel}
              </p>
            )}
          </div>
          <Image src={content.posterFrame.src} alt="" fill sizes="(min-width: 1024px) 26vw, 88vw" className="pointer-events-none" />
        </div>

        <div className="mt-10 lg:mt-[calc(var(--dp)*68)] lg:pl-[calc(var(--dp)*124)] lg:pr-[calc(var(--dp)*80)]">
          <h1 id="event-title" className="font-poster text-[clamp(1.6rem,6vw,2.1rem)] font-normal not-italic normal-case leading-[1.2] text-ink lg:text-[calc(var(--dp)*32)]">
            {headline.replace(/\.?$/, '.')}
          </h1>
          <p className="mt-4 font-display text-[1rem] font-bold leading-none text-[#168961] lg:mt-[calc(var(--dp)*20)] lg:text-[max(13px,calc(var(--dp)*16))]">{label}</p>

          <dl className="mt-6 space-y-4 font-display text-[0.975rem] leading-snug text-ink lg:mt-[calc(var(--dp)*26)] lg:space-y-[calc(var(--dp)*24)] lg:text-[max(13px,calc(var(--dp)*15.5))]">
            {rows.map((row) => (
              <div key={row.term} className="flex flex-wrap gap-x-2">
                <dt className="font-bold">{row.term}:</dt>
                <dd className="font-medium">{typeof row.value === 'string' ? `${row.value.replace(/\.$/, '')}.` : row.value}</dd>
              </div>
            ))}
          </dl>

          {event.notes?.length ? (
            <div className="mt-6 space-y-1.5 border-t border-ink/20 pt-5 font-display text-[0.95rem] font-medium leading-snug text-[#333] lg:mt-[calc(var(--dp)*28)] lg:max-w-[calc(var(--dp)*560)] lg:text-[max(13px,calc(var(--dp)*15))]">
              {event.notes.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          ) : null}

          {/* Mascot in the flow under the facts (right-aligned) so long notes push it down instead of running under it. */}
          <Image
            src={content.mascot.src}
            alt=""
            width={content.mascot.width}
            height={content.mascot.height}
            className="pointer-events-none ml-auto mt-8 block h-auto w-28 sm:w-36 lg:mt-[calc(var(--dp)*24)] lg:w-[calc(var(--dp)*196)]"
          />
        </div>
      </div>
    </article>
  );
}
