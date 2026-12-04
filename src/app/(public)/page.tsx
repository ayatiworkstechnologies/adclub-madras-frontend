import { AdvertisingStory, Education, Gallery, Heartbeat, HomeHero, IndustryGrowth, Membership, UpcomingEvents } from '@/components/sections/home';
import { getHomepageContent } from '@/services/homepage.service';

export default async function HomePage() {
  const content = await getHomepageContent();
  return (
    <>
      {/* One continuous sheet of paper from the hero through Gallery Moments, so no hand-off has a seam. */}
      <div className="paper-tile">
        <HomeHero content={content.hero} />
        <Heartbeat content={content.heartbeat} />
        <AdvertisingStory content={content.advertisingStory} />
        <Education content={content.education} />
        <IndustryGrowth content={content.industryGrowth} />
        <Membership content={content.membership} />
        <UpcomingEvents content={content.upcomingEvents} />
        <Gallery content={content.gallery} />
      </div>
    </>
  );
}
