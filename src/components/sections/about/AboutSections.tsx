import { PageBanner } from '@/components/sections/PageBanner';
import type { AboutPageSections } from '@/types/about';
import { AboutSectionNav } from './AboutSectionNav';
import { ExecutiveCommittee } from './ExecutiveCommittee';
import { LegacyCreativeMinds } from './LegacyCreativeMinds';
import { LegendaryJourney } from './LegendaryJourney';
import { OurFacilities } from './OurFacilities';
import { PastPresidents } from './PastPresidents';
import { RemarkableJourney } from './RemarkableJourney';

/**
 * The About Us page, for visitors and for the CMS preview. One paper sheet holds the sticky
 * section nav and every section, so the nav can stay pinned for the whole page. Sections
 * without content are left out.
 */
export function AboutSections({ content }: { content: AboutPageSections }) {
  return (
    <div className="paper-tile @container relative [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} taglineClassName="md:top-[calc(var(--dp)*131)] md:left-[calc(50%+var(--dp)*317)]" />
      {content.navItems.length > 0 && <AboutSectionNav items={content.navItems} />}
      {content.legacy && <LegacyCreativeMinds content={content.legacy} />}
      {content.journey && <RemarkableJourney content={content.journey} />}
      {content.pastPresidents && <PastPresidents content={content.pastPresidents} />}
      {content.executiveCommittee && <ExecutiveCommittee content={content.executiveCommittee} />}
      {content.facilities && <OurFacilities content={content.facilities} />}
      {content.legendaryJourney && <LegendaryJourney content={content.legendaryJourney} />}
    </div>
  );
}
