'use client';

import { useId, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import type { EventsPillar, EventsPillarsSection } from '@/types/events';
import type { ImageAsset } from '@/types/homepage';

/**
 * The three pillars (Inspire / Educate / Engage) as ink panels. Each header
 * carries the pillar name, its one-liner and its programmes as yellow tags;
 * the white square in the corner opens the panel to show one card per
 * programme over the panel artwork. The first pillar starts open.
 */
export function PillarAccordion({ content }: { content: EventsPillarsSection }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set([content.pillars[0]?.id]));
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <section id={content.sectionId} aria-label={content.heading} className="about-frame space-y-5 pb-12 lg:space-y-[calc(var(--dp)*26)] lg:pb-[calc(var(--dp)*80)]">
      {content.pillars.map((pillar) => (
        <Pillar key={pillar.id} pillar={pillar} swirl={content.background.src} card={content.cardBackground} open={open.has(pillar.id)} onToggle={() => toggle(pillar.id)} />
      ))}
    </section>
  );
}

function Pillar({
  pillar,
  swirl,
  card,
  open,
  onToggle,
}: {
  pillar: EventsPillar;
  swirl: string;
  card: ImageAsset;
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();
  const tags = pillar.programmes;

  return (
    <article className="relative isolate overflow-hidden bg-ink text-ivory">
      {/* Green swirl across the whole panel: the artwork is used as a mask so it always reads as the brand green on ink. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-4%] top-[8%] -z-10 h-[min(84%,calc(var(--dp)*400))] bg-[#1d5a40] opacity-80 [mask-position:center] [mask-repeat:no-repeat] [mask-size:100%_100%] max-lg:h-[min(84%,22rem)]"
        style={{ maskImage: `url(${swirl})`, WebkitMaskImage: `url(${swirl})` }}
      />
      {/* Header: clicking anywhere but a tag toggles; the corner square is the keyboard control. */}
      <div
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a,button')) onToggle();
        }}
        className="flex cursor-pointer flex-col gap-3 px-5 pb-5 pr-16 pt-5 md:flex-row md:items-end md:justify-between md:gap-6 lg:px-[calc(var(--dp)*32)] lg:pb-[calc(var(--dp)*24)] lg:pr-[calc(var(--dp)*80)] lg:pt-[calc(var(--dp)*26)]"
      >
        <div>
          <h3 className="font-display text-[1.5rem] font-extrabold italic uppercase leading-none text-yellow lg:text-[calc(var(--dp)*26)]">{pillar.title}</h3>
          <p className="mt-2.5 font-display text-[0.95rem] font-medium leading-snug capitalize text-ivory/90 lg:mt-[calc(var(--dp)*14)] lg:text-[max(13px,calc(var(--dp)*15))]">{pillar.subtitle}</p>
        </div>
        <ul aria-label={`${pillar.title.replace(/^\d+\s*-\s*/, '')} programmes`} className="flex flex-wrap gap-x-4 gap-y-1.5 md:justify-end lg:gap-x-[calc(var(--dp)*18)]">
          {tags.map((p) => (
            <li key={p.title} className="flex items-center gap-1.5 font-display text-[0.8rem] font-bold uppercase tracking-[0.02em] text-yellow lg:text-[max(11px,calc(var(--dp)*13))]">
              <span aria-hidden className="size-1 rounded-full bg-yellow" />
              {p.href ? (
                <Link href={p.href} className="link-underline">{p.title}</Link>
              ) : (
                p.title
              )}
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${open ? 'Collapse' : 'Expand'} ${pillar.title}`}
        onClick={onToggle}
        className="absolute right-0 top-0 grid size-10 place-items-center bg-ivory text-ink transition-colors hover:bg-yellow lg:size-[max(36px,calc(var(--dp)*44))]"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-4" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round">
          <path d="M3 8h10" />
          <path d="M8 3v10" className={cn('origin-center transition-transform duration-300', open && 'scale-y-0')} />
        </svg>
      </button>

      {/* Height animates through the 0fr → 1fr grid-row trick; `inert` keeps closed cards out of the tab order. */}
      <div id={panelId} role="region" aria-label={pillar.title} inert={!open} className={cn('grid transition-[grid-template-rows] duration-500 ease-out-expo', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">
          <div className="px-5 pb-6 pt-3 lg:px-[calc(var(--dp)*20)] lg:pb-[calc(var(--dp)*44)] lg:pt-[calc(var(--dp)*22)]">
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-[calc(var(--dp)*24)]">
              {pillar.programmes.map((p) => (
                <li key={p.title} className="relative isolate overflow-hidden bg-white px-5 pb-7 pt-6 text-ink lg:px-[calc(var(--dp)*26)] lg:pb-[calc(var(--dp)*30)] lg:pt-[calc(var(--dp)*26)]">
                  {/* Sunburst behind the card copy, centred and slightly larger than the card so its petals bleed off the edges. */}
                  <Image
                    src={card.src}
                    alt=""
                    width={card.width}
                    height={card.height}
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 45vw, 90vw"
                    className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[112%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2"
                  />
                  <h4 className="flex items-center gap-[0.7em] font-display text-[1.15rem] font-extrabold uppercase leading-none text-[#168961] lg:text-[calc(var(--dp)*19)]">
                    <span aria-hidden className="size-[0.3em] shrink-0 bg-[#168961]" />
                    {p.title}.
                  </h4>
                  <p className="mt-3 pl-[1.15rem] font-display text-[0.9rem] font-medium capitalize leading-[1.4] text-ink lg:mt-[calc(var(--dp)*16)] lg:pl-[calc(var(--dp)*19)] lg:text-[max(13px,calc(var(--dp)*14.5))]">{p.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}
