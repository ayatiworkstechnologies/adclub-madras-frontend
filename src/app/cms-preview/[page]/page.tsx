import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache, type ComponentType } from 'react';
import { SamplePage } from '@/components/cms/SamplePage';
import { AboutSections } from '@/components/sections/about/AboutSections';
import { HomeSections } from '@/components/sections/home';
import { PgdamDesign } from '@/components/sections/pgdam/PgdamDesign';
import { ProgrammeSections } from '@/components/sections/programmes/ProgrammeSections';
import { adminGet } from '@/lib/api/admin.server';
import { aboutFromCms } from '@/lib/cms/about';
import { homepageFromCms } from '@/lib/cms/homepage';
import { contentMetadata } from '@/lib/cms/metadata';
import { pgdaFromCms } from '@/lib/cms/pgda';
import { programmeFromCms } from '@/lib/cms/programme';
import { EventDetail } from '@/components/sections/events/EventDetail';
import { EventsSections } from '@/components/sections/events/EventsSections';
import { eventDetailContent } from '@/data/events';
import { eventsFromCms } from '@/lib/cms/events';
import { withOtherPages } from '@/services/homepage.service';
import { GalleryDetail } from '@/components/sections/gallery/GalleryDetail';
import { GalleryGrid } from '@/components/sections/gallery/GalleryGrid';
import { galleryDetailContent } from '@/data/gallery';
import { galleryFromCms } from '@/lib/cms/gallery';
import { withEvents as albumsWithEvents } from '@/services/gallery.service';
import { getEvents } from '@/services/events.service';
import { MembershipSections } from '@/components/sections/membership/MembershipSections';
import { membershipFromCms } from '@/lib/cms/membership';
import { PageBanner } from '@/components/sections/PageBanner';
import { CareersBoard } from '@/components/sections/careers/CareersBoard';
import { HeadlineList } from '@/components/sections/headline/HeadlineList';
import { PressList } from '@/components/sections/press/PressList';
import { careersFromCms } from '@/lib/cms/careers';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { PolicyView } from '@/components/sections/legal/PolicyPage';
import { legalFromCms, POLICIES, type PolicyKey } from '@/lib/cms/legal';
import { settingsFromCms } from '@/lib/cms/settings';
import { headlineFromCms, pressFromCms } from '@/lib/cms/news';
import type { PublishedPage } from '@/types/content';

type Props = { params: Promise<{ page: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
type ViewProps = { content: PublishedPage; query: Record<string, string | string[] | undefined> };

/** The tickets and the collage show published events and albums: their drafts are previewed on their own pages. */
async function Homepage({ content }: ViewProps) {
  return (
    <main>
      <HomeSections content={await withOtherPages(homepageFromCms(content, { draft: true }))} />
    </main>
  );
}

/** The calendar with its draft events. Their links open each event's draft page here. */
function Events({ content, query }: ViewProps) {
  const page = eventsFromCms(content);
  const events = (page.list?.events ?? []).map((event) => ({ ...event, cta: { ...event.cta, href: `/cms-preview/events?event=${encodeURIComponent(event.slug)}` } }));
  const chosen = typeof query.event === 'string' ? events.find((event) => event.slug === query.event) : undefined;
  if (chosen) {
    return (
      <main className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
        <EventDetail event={chosen} content={{ ...eventDetailContent, back: { ...eventDetailContent.back, href: '/cms-preview/events#events-list' } }} />
      </main>
    );
  }
  return (
    <main>
      <EventsSections content={{ ...page, ...(page.list && { list: { ...page.list, events } }) }} />
    </main>
  );
}

/** The albums with their drafts. Each card opens the album's draft page here. */
async function Gallery({ content, query }: ViewProps) {
  const { grid, albums } = galleryFromCms(content);
  const shown = albumsWithEvents(albums, await getEvents());
  const chosen = typeof query.album === 'string' ? shown.find((album) => album.slug === query.album) : undefined;
  const frame = 'paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]';
  if (chosen) {
    return (
      <main className={frame}>
        <GalleryDetail album={chosen} content={{ ...galleryDetailContent, back: { ...galleryDetailContent.back, href: '/cms-preview/gallery#moments' } }} />
      </main>
    );
  }
  return <main className={frame}>{grid && <GalleryGrid content={{ ...grid, albums: shown }} linkPrefix="/cms-preview/gallery?album=" />}</main>;
}

function Membership({ content }: { content: PublishedPage }) {
  return (
    <main>
      <MembershipSections content={membershipFromCms(content, { draft: true })} />
    </main>
  );
}

const SHEET = 'paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]';

function Careers({ content }: { content: PublishedPage }) {
  const page = careersFromCms(content, { draft: true });
  return (
    <main className={SHEET}>
      <PageBanner content={page.banner} />
      {page.careers && <CareersBoard content={page.careers} />}
    </main>
  );
}

function Press({ content }: { content: PublishedPage }) {
  const page = pressFromCms(content, { draft: true });
  return (
    <main className={SHEET}>
      <PageBanner content={page.banner} />
      {page.list && <PressList content={page.list} />}
    </main>
  );
}

function Headline({ content }: { content: PublishedPage }) {
  const page = headlineFromCms(content, { draft: true });
  return (
    <main className={SHEET}>
      <PageBanner content={page.banner} />
      {page.headline && <HeadlineList content={page.headline} />}
    </main>
  );
}

/** The header, menu and footer with the draft settings, around a note. */
function Settings({ content }: { content: PublishedPage }) {
  const settings = settingsFromCms(content);
  return (
    <>
      {/* Not sticky here: the preview bar holds the top. */}
      <div className="relative">
        <Header content={{ ...settings.header, logo: { ...settings.header.logo, image: settings.logo } }} />
      </div>
      <main id="main" className="paper-tile">
        <p className="mx-auto max-w-page px-gutter py-24 text-lg">
          Every page shows this header and footer. Open the menu to check its links. Page titles end with “{settings.seo?.title || settings.name}”.
        </p>
      </main>
      <Footer settings={settings} />
    </>
  );
}

/** One policy at a time, chosen with `?policy=`. */
function Legal({ content, query }: ViewProps) {
  const pages = legalFromCms(content);
  const keys = Object.keys(POLICIES) as PolicyKey[];
  const policy = keys.find((k) => k === query.policy) ?? keys[0];
  return (
    <main>
      <nav aria-label="Policies" className="flex flex-wrap gap-4 border-b-2 border-ink bg-ivory px-4 py-3 sm:px-6">
        {keys.map((k) => (
          <Link key={k} href={`/cms-preview/legal?policy=${k}`} aria-current={k === policy ? 'page' : undefined} className="font-bold underline-offset-4 aria-[current=page]:underline">
            {pages.documents[k]?.title ?? POLICIES[k].design.title}
          </Link>
        ))}
      </nav>
      <PolicyView policy={policy} pages={pages} />
    </main>
  );
}

function About({ content }: { content: PublishedPage }) {
  return (
    <main>
      <AboutSections content={aboutFromCms(content, { draft: true })} />
    </main>
  );
}

function Pgda({ content }: { content: PublishedPage }) {
  return (
    <main>
      <PgdamDesign content={pgdaFromCms(content, { draft: true })} preview />
    </main>
  );
}

function Programme({ content }: { content: PublishedPage }) {
  const programme = programmeFromCms(content);
  return <main>{programme && <ProgrammeSections content={programme} />}</main>;
}

/** The component that draws each CMS page. Use the same one as the public page. */
const PAGES: Record<string, ComponentType<ViewProps>> = {
  homepage: Homepage,
  events: Events,
  gallery: Gallery,
  membership: Membership,
  settings: Settings,
  legal: Legal,
  careers: Careers,
  press: Press,
  headline: Headline,
  about: About,
  pgda: Pgda,
  adtalks: Programme,
  sparks: Programme,
  workshops: Programme,
  ...(process.env.NODE_ENV === 'development' && { sample: SamplePage }),
};

const loadDraft = cache((page: string) => adminGet<PublishedPage>(`/content/pages/${encodeURIComponent(page)}/preview`));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const draft = await loadDraft((await params).page);
  const { title, ...rest } = contentMetadata(draft.ok ? draft.data.seo : null, { title: 'Preview' });
  // Never indexed, whatever the page's own setting says.
  return { ...rest, title: { absolute: String(title) }, robots: { index: false, follow: false } };
}

function Notice({ children }: { children: string }) {
  return <p className="mx-auto max-w-page px-gutter py-16 text-lg">{children}</p>;
}

/** A page built from its saved drafts. Only signed-in CMS users reach it; the API checks again. */
export default async function PreviewPage({ params, searchParams }: Props) {
  const { page } = await params;
  const query = await searchParams;
  const draft = await loadDraft(page);
  if (!draft.ok && draft.reason !== 'unavailable') notFound();

  const View = PAGES[page];
  return (
    <>
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b-2 border-ink bg-charcoal px-4 py-3 text-ivory sm:px-6">
        <p>
          <strong>Preview.</strong> Saved drafts, not what visitors see.
        </p>
        <Link href={`/admin/pages/${page}`} className="font-bold underline underline-offset-4">
          Back to editing
        </Link>
      </div>
      {!draft.ok ? (
        <Notice>The preview did not load. Reload the page to try again.</Notice>
      ) : !View ? (
        <Notice>This page has no preview yet.</Notice>
      ) : Object.keys(draft.data.sections).length === 0 ? (
        <Notice>No drafts are saved for this page yet.</Notice>
      ) : (
        <View content={draft.data} query={query} />
      )}
    </>
  );
}
