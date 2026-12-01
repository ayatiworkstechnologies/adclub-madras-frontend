import { Suspense } from 'react';
import { Heartbeat, HomeHero } from '@/components/sections/home';
import { MaddysBanner } from '@/components/sections/MaddysBanner';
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
      {/* One continuous sheet of paper behind the hero and Heartbeat, so the hand-off has no seam. */}
      <div className="paper-texture">
        <HomeHero content={content.hero} />
        <Heartbeat content={content.heartbeat} />
      </div>
      <MaddysBanner />
      <Suspense fallback={null}>
        <UpcomingEvents />
      </Suspense>
    </>
  );
}
