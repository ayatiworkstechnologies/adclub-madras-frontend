import { z } from 'zod';
import { legalNav, privacyContent, refundContent, termsContent } from '@/data/legal';
import type { PublishedPage, PublishedSeo } from '@/types/content';
import type { LegalBlock, LegalNav, LegalPageContent } from '@/types/legal';

/**
 * Turns the CMS page `legal` (`content/legal.py` in the backend) into the three policy pages.
 * Banners and each page's text animation come from the website's code. The box of policy links
 * lists the published policies only; an unpublished policy's page shows its banner alone.
 */

export type PolicyKey = 'privacy-policy' | 'terms' | 'refund-cancellation';

/** Where each policy lives, with its look from the code. */
export const POLICIES: Record<PolicyKey, { path: string; design: LegalPageContent }> = {
  'privacy-policy': { path: '/privacy-policy', design: privacyContent },
  terms: { path: '/terms', design: termsContent },
  'refund-cancellation': { path: '/refund-cancellation', design: refundContent },
};

const text = z.string();
const document = z.object({
  title: text,
  effective_label: text,
  effective_date: text,
  parts: z.array(
    z.object({
      heading: text,
      blocks: z.array(
        z.object({ kind: z.enum(['paragraph', 'links', 'lines']), lead: text, text, links: z.array(z.object({ label: text, link: text })) }),
      ),
    }),
  ),
});
const sections = z.object({
  policies: z.object({ title: text }),
  'privacy-policy': document,
  terms: document,
  'refund-cancellation': document,
});

export interface LegalPages {
  documents: Partial<Record<PolicyKey, LegalPageContent>>;
  nav: LegalNav;
  /** Shared by the three pages; each keeps its own title. */
  seo: PublishedSeo | null;
}

function block(b: z.infer<typeof document>['parts'][number]['blocks'][number]): LegalBlock {
  const links = b.links.map((l) => ({ label: l.label, href: l.link }));
  if (b.kind === 'links') return { kind: 'links', text: b.text, links };
  if (b.kind === 'lines') return { kind: 'lines', lead: b.lead, text: b.text, lines: links };
  return { kind: 'p', text: b.text };
}

export function legalFromCms(page: PublishedPage): LegalPages {
  const cms = sections.partial().parse(page.sections);
  const documents: LegalPages['documents'] = {};
  for (const [key, { design }] of Object.entries(POLICIES) as [PolicyKey, (typeof POLICIES)[PolicyKey]][]) {
    const doc = cms[key];
    if (!doc) continue;
    documents[key] = {
      ...design,
      title: doc.title,
      effectiveDate: doc.effective_label && doc.effective_date ? { label: doc.effective_label, value: doc.effective_date } : undefined,
      sections: doc.parts.map((part) => ({ heading: part.heading || undefined, blocks: part.blocks.map(block) })),
    };
  }
  return {
    documents,
    seo: page.seo,
    nav: {
      title: cms.policies?.title ?? legalNav.title,
      links: (Object.keys(POLICIES) as PolicyKey[]).filter((k) => documents[k]).map((k) => ({ label: documents[k]!.title, href: POLICIES[k].path })),
    },
  };
}

/** Without the CMS: the policies as written in `src/data/legal.ts`. */
export const builtInLegal: LegalPages = {
  documents: { 'privacy-policy': privacyContent, terms: termsContent, 'refund-cancellation': refundContent },
  nav: legalNav,
  seo: null,
};
