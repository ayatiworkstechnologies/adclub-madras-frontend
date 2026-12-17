import type { HomepageSections } from '@/types/homepage';
import { AdvertisingStory } from './AdvertisingStory';
import { Education } from './Education';
import { Gallery } from './Gallery';
import { Heartbeat } from './Heartbeat';
import { HomeHero } from './HomeHero';
import { IndustryGrowth } from './IndustryGrowth';
import { Membership } from './Membership';
import { UpcomingEvents } from './UpcomingEvents';

/** The homepage, for visitors and for the CMS preview. Sections without content are left out. */
export function HomeSections({ content }: { content: HomepageSections }) {
  return (
    // One continuous sheet of paper from the hero through Gallery Moments, so no hand-off has a seam.
    <div className="paper-tile">
      {content.hero ? <HomeHero content={content.hero} /> : <h1 className="sr-only">Advertising Club Madras</h1>}
      {content.heartbeat && <Heartbeat content={content.heartbeat} />}
      {content.advertisingStory && <AdvertisingStory content={content.advertisingStory} />}
      {content.education && <Education content={content.education} />}
      {content.industryGrowth && <IndustryGrowth content={content.industryGrowth} />}
      {content.membership && <Membership content={content.membership} />}
      {content.upcomingEvents && <UpcomingEvents content={content.upcomingEvents} />}
      {content.gallery && <Gallery content={content.gallery} />}
    </div>
  );
}
