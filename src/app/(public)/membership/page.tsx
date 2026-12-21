import type { Metadata } from 'next';
import { MembershipSections } from '@/components/sections/membership/MembershipSections';
import { contentMetadata } from '@/lib/cms/metadata';
import { getMembershipPage } from '@/services/membership.service';
import { publicMetadata } from '@/lib/seo/site';

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/membership', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  return contentMetadata((await getMembershipPage()).seo, {
    title: 'Membership',
    description:
      "Become a member of the Advertising Club Madras: connect with Chennai's advertising, media and marketing community, learn from industry leaders and get exclusive access to Ad Club events.",
  });
}

/** Become a Member, from the CMS when it is on. Information only: joining happens through the button's page. */
export default async function MembershipPage() {
  return <MembershipSections content={(await getMembershipPage()).content} />;
}
