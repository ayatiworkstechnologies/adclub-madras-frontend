import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { UnitedByCreativity } from '@/components/sections/membership/UnitedByCreativity';
import { WhyBecomeMember } from '@/components/sections/membership/WhyBecomeMember';
import { MembershipFees } from '@/components/sections/membership/MembershipFees';
import { membershipContent } from '@/data/membership';

export const metadata: Metadata = {
  title: 'Membership',
  description:
    "Become a member of the Advertising Club Madras: connect with Chennai's advertising, media and marketing community, learn from industry leaders and get exclusive access to Ad Club events.",
};

/** Become a Member. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. */
export default function MembershipPage() {
  const content = membershipContent;
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      <UnitedByCreativity content={content.intro} />
      <WhyBecomeMember content={content.benefits} />
      <MembershipFees content={content.fees} />
    </div>
  );
}
