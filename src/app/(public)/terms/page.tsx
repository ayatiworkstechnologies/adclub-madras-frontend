import { PolicyPage, policyMetadata } from '@/components/sections/legal/PolicyPage';
import { publicMetadata } from '@/lib/seo/site';

export const generateMetadata = async () => publicMetadata('/terms', await policyMetadata('terms'));

/** From the CMS when it is on. */
export default function TermsPage() {
  return <PolicyPage policy="terms" />;
}
