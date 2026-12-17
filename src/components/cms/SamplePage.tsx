import { cn } from '@/lib/utils/cn';
import type { PublishedMedia, PublishedPage } from '@/types/content';

/* Matches SampleHero and SampleHighlights in the backend's content/sample.py. */
interface Hero {
  heading: string;
  introduction: string;
  image: PublishedMedia | null;
  background: 'ivory' | 'yellow' | 'green';
  button_label: string;
  button_link: string;
}
interface Highlights {
  heading: string;
  highlights: { title: string; text: string; image: PublishedMedia | null }[];
  brochure: PublishedMedia | null;
  numbered: boolean;
}

const backgrounds = { ivory: 'bg-ivory text-ink', yellow: 'bg-yellow text-ink', green: 'bg-green text-white' };

function Picture({ image, className }: { image: PublishedMedia; className?: string }) {
  // Draft files need the session cookie, which the Next.js image optimiser cannot send.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image.url} alt={image.alt} width={image.width ?? undefined} height={image.height ?? undefined} className={cn('h-auto max-w-full', className)} />;
}

/** Shows the CMS sample page in the preview. Development only: it has no public address. */
export function SamplePage({ content }: { content: PublishedPage }) {
  const { hero, highlights } = content.sections as { hero?: Hero; highlights?: Highlights };
  return (
    <main>
      {hero && (
        <section className={cn('px-gutter py-16', backgrounds[hero.background])}>
          <div className="mx-auto grid max-w-page items-center gap-10 md:grid-cols-2">
            <div className="min-w-0">
              <h1 className="[overflow-wrap:anywhere]">{hero.heading}</h1>
              <p className="mt-5 text-lg whitespace-pre-line">{hero.introduction}</p>
              {hero.button_label && hero.button_link && (
                <a href={hero.button_link} className="mt-6 inline-flex min-h-12 items-center border-2 border-ink bg-ink px-6 font-bold text-white">
                  {hero.button_label}
                </a>
              )}
            </div>
            {hero.image && <Picture image={hero.image} className="border-2 border-ink" />}
          </div>
        </section>
      )}
      {highlights && (
        <section className="px-gutter py-16">
          <div className="mx-auto max-w-page">
            <h2 className="[overflow-wrap:anywhere]">{highlights.heading}</h2>
            <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {highlights.highlights.map((h, i) => (
                <li key={i} className="min-w-0">
                  {h.image && <Picture image={h.image} className="mb-4 border-2 border-ink" />}
                  <h3 className="[overflow-wrap:anywhere]">
                    {highlights.numbered && `${i + 1}. `}
                    {h.title}
                  </h3>
                  <p className="mt-2 whitespace-pre-line">{h.text}</p>
                </li>
              ))}
            </ul>
            {highlights.brochure && (
              <a href={highlights.brochure.url} className="mt-8 inline-block font-bold underline underline-offset-4">
                Download the brochure (PDF)
              </a>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
