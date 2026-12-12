import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageBanner } from '@/components/sections/PageBanner';
import { EventDetail } from '@/components/sections/events/EventDetail';
import { eventDetailContent, eventsContent, getEventBySlug } from '@/data/events';

/** One page per event in the archive, prerendered at build time. */
export function generateStaticParams() {
  return eventsContent.list.events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) return { title: 'Event not found' };
  return {
    title: event.title,
    description: [event.kind, event.date, event.venue].filter(Boolean).join(' · '),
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

function EventContent({ slug }: { slug: string }) {
  const event = getEventBySlug(slug);
  if (!event) notFound();
  return <EventDetail event={event} content={eventDetailContent} />;
}
