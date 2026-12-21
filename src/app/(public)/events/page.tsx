import type { Metadata } from 'next';
import { EventsSections } from '@/components/sections/events/EventsSections';
import { contentMetadata } from '@/lib/cms/metadata';
import { getEventsPage } from '@/services/events.service';
import { publicMetadata } from '@/lib/seo/site';

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/events', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  return contentMetadata((await getEventsPage()).seo, {
    title: 'Ad ‘Clubbin’ Calendar',
    description:
      'What’s on at the Advertising Club Madras: the MADDYs, AdTalks, Sparks, workshops and community events that keep Chennai’s advertising story alive.',
  });
}

/** Events calendar, from the CMS when it is on. */
export default async function EventsPage() {
  return <EventsSections content={(await getEventsPage()).content} />;
}
