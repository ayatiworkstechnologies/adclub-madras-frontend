import { z } from 'zod';
import type { PublishedPage } from '@/types/content';

const media = z.object({ url: z.string(), mime_type: z.string(), width: z.number().nullable(), height: z.number().nullable(), alt: z.string() });

const schema = z.object({
  slug: z.string(),
  sections: z.record(z.string(), z.unknown()),
  collections: z.record(z.string(), z.array(z.object({ id: z.string() }).loose())).default({}),
  seo: z.object({ title: z.string(), description: z.string(), share_image: media.nullable(), hide_from_search: z.boolean() }).nullable(),
});

/**
 * Published content of one CMS page. Throws when the CMS does not answer properly. Let it
 * throw out of the `use cache` function: Next.js then keeps serving the last good copy.
 * Falling back to local content could show something that was unpublished on purpose.
 */
export async function fetchPublishedPage(apiUrl: string, page: string, timeout = 8000): Promise<PublishedPage> {
  const res = await fetch(`${apiUrl}/content/${page}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new Error(`The CMS answered ${res.status} for the published page "${page}"`);
  return schema.parse(await res.json()) as PublishedPage;
}
