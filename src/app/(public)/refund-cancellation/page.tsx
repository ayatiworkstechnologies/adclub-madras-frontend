import { PolicyPage, policyMetadata } from '@/components/sections/legal/PolicyPage';
import { publicMetadata } from '@/lib/seo/site';

export const generateMetadata = async () => publicMetadata('/refund-cancellation', await policyMetadata('refund-cancellation'));

/** From the CMS when it is on. */
export default function RefundPage() {
  return <PolicyPage policy="refund-cancellation" />;
}
