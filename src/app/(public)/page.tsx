import { Suspense } from 'react';
import { AdvertisingStory, Education, Heartbeat, HomeHero, IndustryGrowth } from '@/components/sections/home';
import { EventsStrip } from '@/components/sections/EventsStrip';
import { getUpcomingEvents } from '@/lib/api/events';
import type { EventSummary } from '@/types';
import { getHomepageContent } from '@/services/homepage.service';

async function loadEvents(): Promise<EventSummary[]> {
  try {
    return await getUpcomingEvents();
  } catch {
    // Backend not connected yet (Week 2 integration). Falls back to an empty state.
    return [];
  }
}

/** Live event data is streamed so the rest of the page can be prerendered (Cache Components). */
async function UpcomingEvents() {
  const events = await loadEvents();
  return <EventsStrip events={events} />;
}

export default async function HomePage() {
  const content = await getHomepageContent();
  return (
    <>
      {/* One continuous sheet of paper from the hero through Grow with the Industry, so no hand-off has a seam. */}
      <div className="paper-tile">
        <HomeHero content={content.hero} />
        <Heartbeat content={content.heartbeat} />
        <AdvertisingStory content={content.advertisingStory} />
        <Education content={content.education} />
        <IndustryGrowth content={content.industryGrowth} />
      </div>
      <Suspense fallback={null}>
        <UpcomingEvents />
      </Suspense>
    </>
  );
}
