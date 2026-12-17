import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageBanner } from '@/components/sections/PageBanner';
import { EventDetail } from '@/components/sections/events/EventDetail';
import { formatDate } from '@/components/sections/events/event-format';
import { eventDetailContent } from '@/data/events';
import { getEventBySlug, getEvents } from '@/services/events.service';

/** One page per published event, prerendered at build time. Events published later render on first visit. */
export async function generateStaticParams() {
  const events = await getEvents();
  // Cache Components needs at least one; an unknown address is a 404.
  return events.length ? events.map((event) => ({ slug: event.slug })) : [{ slug: 'none' }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const event = await getEventBySlug((await params).slug);
  if (!event) return { title: 'Event not found' };
  return {
    title: event.seoTitle ?? event.title,
    description: event.seoDescription ?? [event.kind, formatDate(event.date), event.venue].filter(Boolean).join(' · '),
    ...(event.poster && { openGraph: { images: [{ url: event.poster.src, width: event.poster.width, height: event.poster.height, alt: event.poster.alt }] } }),
  };
}

/**
 * Event detail. Same paper sheet and `--dp` artboard unit as the other inner pages.
 * The params read sits inside `<Suspense>` so navigations get an instant shell (Cache Components).
 */
export default function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={eventDetailContent.banner} />
      <Suspense fallback={<div aria-hidden className="min-h-[70vh] lg:min-h-[calc(var(--dp)*560)]" />}>
        {params.then(({ slug }) => (
          <EventContent slug={slug} />
        ))}
      </Suspense>
    </div>
  );
}

async function EventContent({ slug }: { slug: string }) {
  const event = await getEventBySlug(slug);
  if (!event) notFound();
  return <EventDetail event={event} content={eventDetailContent} />;
}
