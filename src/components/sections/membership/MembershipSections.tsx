import { PageBanner } from '@/components/sections/PageBanner';
import type { MembershipPageSections } from '@/types/membership';
import { MembershipFees } from './MembershipFees';
import { UnitedByCreativity } from './UnitedByCreativity';
import { WhyBecomeMember } from './WhyBecomeMember';

/** Become a Member, drawing only the sections it is given. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export function MembershipSections({ content }: { content: MembershipPageSections }) {
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      {content.banner && <PageBanner content={content.banner} />}
      {content.intro && <UnitedByCreativity content={content.intro} />}
      {content.benefits && <WhyBecomeMember content={content.benefits} />}
      {content.fees && <MembershipFees content={content.fees} />}
    </div>
  );
}
