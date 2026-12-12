import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { BillboardIntro } from '@/components/sections/events/BillboardIntro';
import { PillarAccordion } from '@/components/sections/events/PillarAccordion';
import { EventsList } from '@/components/sections/events/EventsList';
import { eventsContent } from '@/data/events';

export const metadata: Metadata = {
  title: 'Ad ‘Clubbin’ Calendar',
  description:
    'What’s on at the Advertising Club Madras: the MADDYs, AdTalks, Sparks, workshops and community events that keep Chennai’s advertising story alive.',
};

/** Events calendar. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default function EventsPage() {
  const content = eventsContent;
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      <BillboardIntro content={content.intro} />
      <PillarAccordion content={content.pillars} />
      <EventsList content={content.list} />
    </div>
  );
}
