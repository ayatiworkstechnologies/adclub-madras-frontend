import type { Metadata } from 'next';
import { PageBanner } from '@/components/sections/PageBanner';
import { contentMetadata } from '@/lib/cms/metadata';
import { POLICIES, type LegalPages, type PolicyKey } from '@/lib/cms/legal';
import { SITE_METADATA } from '@/lib/constants/site-metadata';
import { getLegalPages } from '@/services/legal.service';
import { LegalDocument } from './LegalDocument';

export async function policyMetadata(key: PolicyKey): Promise<Metadata> {
  const { documents, seo } = await getLegalPages();
  const title = documents[key]?.title ?? POLICIES[key].design.title;
  // An empty "Search and sharing" section leaves the site's defaults.
  const filled = seo && (seo.description || seo.share_image || seo.hide_from_search);
  // Without one, a description of its own: the site's default would repeat the homepage's.
  const effective = documents[key]?.effectiveDate;
  const description = `${title} of the Advertising Club Madras${effective ? `, ${effective.label.toLowerCase()} ${effective.value}` : ''}.`;
  return filled ? contentMetadata({ ...seo, title, description: seo.description || description }, SITE_METADATA) : { title, description };
}

/** One policy page: its banner, then the policy while it is published. One paper sheet behind it; `--dp` is one 1440-artboard pixel. */
export function PolicyView({ policy, pages }: { policy: PolicyKey; pages: LegalPages }) {
  const content = pages.documents[policy];
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={POLICIES[policy].design.banner} />
      {content && <LegalDocument content={content} nav={pages.nav} />}
    </div>
  );
}

export async function PolicyPage({ policy }: { policy: PolicyKey }) {
  return <PolicyView policy={policy} pages={await getLegalPages()} />;
}
