import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { AboutSectionNav } from '@/components/sections/about/AboutSectionNav';
import { LegacyCreativeMinds } from '@/components/sections/about/LegacyCreativeMinds';
import { RemarkableJourney } from '@/components/sections/about/RemarkableJourney';
import { PastPresidents } from '@/components/sections/about/PastPresidents';
import { ExecutiveCommittee } from '@/components/sections/about/ExecutiveCommittee';
import { OurFacilities } from '@/components/sections/about/OurFacilities';
import { LegendaryJourney } from '@/components/sections/about/LegendaryJourney';
import { getAboutPageContent } from '@/services/about.service';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'A legacy of creative minds: the Advertising Club Madras brings together advertising and related-industry professionals for learning, networking and the MADDYS awards.',
};

/**
 * About Us. One paper sheet holds the sticky section nav and every section so
 * the nav can stay pinned for the whole page. Sections run in design order.
 */
export default async function AboutPage() {
  const content = await getAboutPageContent();
  return (
    <div className="paper-tile @container relative [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} taglineClassName="md:top-[calc(var(--dp)*131)] md:left-[calc(50%+var(--dp)*317)]" />
      <AboutSectionNav items={content.navItems} />
      <LegacyCreativeMinds content={content.legacy} />
      <RemarkableJourney content={content.journey} />
      <PastPresidents content={content.pastPresidents} />
      <ExecutiveCommittee content={content.executiveCommittee} />
      <OurFacilities content={content.facilities} />
      <LegendaryJourney content={content.legendaryJourney} />
    </div>
  );
}
