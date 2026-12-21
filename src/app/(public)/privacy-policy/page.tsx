import { PolicyPage, policyMetadata } from '@/components/sections/legal/PolicyPage';
import { publicMetadata } from '@/lib/seo/site';

export const generateMetadata = async () => publicMetadata('/privacy-policy', await policyMetadata('privacy-policy'));

/** From the CMS when it is on. */
export default function PrivacyPolicyPage() {
  return <PolicyPage policy="privacy-policy" />;
}
