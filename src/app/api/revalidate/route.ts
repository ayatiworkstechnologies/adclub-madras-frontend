import { createHash, timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { after } from 'next/server';
import { contentTag } from '@/lib/cms/tags';
import { CMS_API_URL } from '@/lib/config/server';
import { loadPublishedAbout } from '@/services/about.service';
import { loadPublishedCareers } from '@/services/careers.service';
import { loadPublishedHeadline } from '@/services/headline.service';
import { loadPublishedLegal } from '@/services/legal.service';
import { loadPublishedSettings } from '@/services/settings.service';
import { loadPublishedPress } from '@/services/press.service';
import { loadPublishedEvents } from '@/services/events.service';
import { loadPublishedGallery } from '@/services/gallery.service';
import { loadPublishedHomepage } from '@/services/homepage.service';
import { loadPublishedMembership } from '@/services/membership.service';
import { loadPublishedPgda } from '@/services/pgda.service';
import { loadPublishedProgramme } from '@/services/programmes.service';

/** Pages that read the CMS, with the function that loads them. */
const LOADERS: Record<string, (apiUrl: string, timeout: number) => Promise<unknown>> = {
  homepage: loadPublishedHomepage,
  about: loadPublishedAbout,
  pgda: loadPublishedPgda,
  membership: loadPublishedMembership,
  careers: loadPublishedCareers,
  press: loadPublishedPress,
  headline: loadPublishedHeadline,
  // Every public page shows the settings, so this refreshes them all. They also decide which
  // albums the gallery shows (see `ALSO`).
  settings: (...args) => Promise.all([loadPublishedSettings(...args), loadPublishedGallery(...args)]),
  legal: loadPublishedLegal,
  // Also refreshes the homepage tickets, which are cached under the same tag.
  events: loadPublishedEvents,
  // Also refreshes the homepage collage and album pages, cached under the same tag.
  gallery: loadPublishedGallery,
  adtalks: (...args) => loadPublishedProgramme('adtalks', ...args),
  sparks: (...args) => loadPublishedProgramme('sparks', ...args),
  workshops: (...args) => loadPublishedProgramme('workshops', ...args),
};

/** Other pages whose content depends on this one. */
const ALSO: Record<string, string[]> = { settings: ['gallery'] };

/** Longer than a page that is being rebuilt can still wait for the CMS (`fetchPublishedPage`). */
const LATE_REBUILD_MS = 10_000;

const digest = (value: string) => createHash('sha256').update(value).digest();
const reply = (status: number, detail: string) => Response.json({ detail }, { status, headers: { 'Cache-Control': 'no-store' } });

/**
 * Called by the backend after a publish or unpublish, with the shared secret. Expires the
 * page's cached content at once, so the next visitor gets the current version.
 *
 * The new version must load first. Without that check, a CMS that stops answering would
 * leave visitors with an error instead of the last good page.
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? '';
  if (secret.length < 32) {
    console.error('[revalidate] REVALIDATE_SECRET is missing or shorter than 32 characters');
    return reply(503, 'Refreshing is not set up');
  }
  // Hashes have equal lengths, so the comparison takes the same time for any guess.
  if (!timingSafeEqual(digest(request.headers.get('authorization') ?? ''), digest(`Bearer ${secret}`))) return reply(401, 'Not allowed');

  const body: unknown = await request.json().catch(() => null);
  const page = body && typeof body === 'object' && 'page' in body ? body.page : null;
  if (typeof page !== 'string' || !/^[a-z0-9-]{1,60}$/.test(page)) return reply(400, 'Name a page');

  const load = LOADERS[page];
  if (!load) return reply(404, 'The website does not read this page from the CMS');
  if (!CMS_API_URL) {
    console.error('[revalidate] CMS_ENABLED is off, so the website does not show CMS content');
    return reply(503, 'The website does not use the CMS yet');
  }
  try {
    await load(CMS_API_URL, 3000);
  } catch (error) {
    console.error(`[revalidate] "${page}" did not load from the CMS, so the old version stays.`, error);
    return reply(502, 'The new version did not load');
  }

  const expire = () => [page, ...(ALSO[page] ?? [])].forEach((name) => revalidateTag(contentTag(name), { expire: 0 }));
  expire();
  // A routine rebuild that read the CMS just before this change may finish just after it, and
  // would store the old version as if it were new. Expiring again removes that one too.
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, LATE_REBUILD_MS));
    expire();
  });
  return reply(200, 'Refreshed');
}
