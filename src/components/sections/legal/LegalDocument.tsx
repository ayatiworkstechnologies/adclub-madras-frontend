'use client';

import { Fragment, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { EASE, MEDIA, gsap, ScrollTrigger, SplitText, useGSAP } from '@/components/animations/gsap';
import type { LegalAnimation, LegalBlock, LegalNav, LegalPageContent } from '@/types/legal';

/**
 * A legal document on the paper sheet: the policy links beside a bordered
 * ivory sheet of numbered sections. Each page plays its own text animation:
 *
 * - `blur-words`  (Privacy): words rise out of a blur, paragraph by paragraph.
 * - `mask-lines`  (Terms): lines slide up out of a mask; headings wipe in.
 * - `scrub-words` (Refund): words light up from faint ink as you scroll past them.
 *
 * Reduced motion shows the text as it is.
 */
export function LegalDocument({ content, nav }: { content: LegalPageContent; nav: LegalNav }) {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();
  // Heading numbers (01, 02…) for the sections that have a heading.
  const numbers = content.sections.reduce<number[]>((acc, section) => [...acc, (acc.at(-1) ?? 0) + (section.heading ? 1 : 0)], []);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MEDIA.motion, () => {
        const text = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('[data-legal-text]'));
        const headings = gsap.utils.toArray<HTMLElement>(el.querySelectorAll('[data-legal-heading]'));
        // Reveal first: a from() tween reads the end state, which must not be the CSS pre-hide.
        el.classList.add('is-anim-ready');
        const cleanups = ANIMATIONS[content.animation](text, headings);
        return () => cleanups.forEach((fn) => fn());
      });
      mm.add(MEDIA.reduce, () => el.classList.add('is-anim-ready'));
      return () => mm.revert();
    },
    { scope: root, dependencies: [content.animation] },
  );

  return (
    <section ref={root} data-anim-scope aria-label={content.title} className="about-frame pb-16 pt-12 lg:pb-[calc(var(--dp)*110)] lg:pt-[calc(var(--dp)*80)]">
      <div className="grid gap-10 lg:grid-cols-[calc(var(--dp)*280)_1fr] lg:gap-[calc(var(--dp)*64)]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="font-display text-[0.8rem] font-bold uppercase tracking-[0.18em] text-[#168961]">{nav.title}</p>
          <ul className="mt-4 flex flex-wrap gap-3 lg:flex-col lg:gap-[calc(var(--dp)*12)]">
            {nav.links.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group flex items-center justify-between gap-3 border-2 border-ink px-4 py-3 font-display text-[0.9rem] font-bold leading-none transition-[background-color,transform,box-shadow] lg:text-[max(13px,calc(var(--dp)*15))]',
                      active ? 'bg-ink text-ivory shadow-hard-sm' : 'bg-ivory/60 text-ink hover:-translate-y-0.5 hover:bg-yellow hover:shadow-hard-sm',
                    )}
                  >
                    {link.label}
                    <ArrowUpRight aria-hidden size={15} strokeWidth={2.2} className={cn('shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5', active && 'text-yellow')} />
                  </Link>
                </li>
              );
            })}
          </ul>
          {content.effectiveDate && (
            <p className="mt-6 w-fit bg-yellow px-3 py-2 font-display text-[0.85rem] font-medium text-ink shadow-hard-sm">
              {content.effectiveDate.label}: <strong className="font-bold">{content.effectiveDate.value}</strong>
            </p>
          )}
        </aside>

        <article className="relative">
          {/* Ink corner bracket, as on the Gallery and Press grids. */}
          <span aria-hidden className="pointer-events-none absolute -left-3 -top-3 size-16 border-l-[1.5px] border-t-[1.5px] border-ink lg:-left-[calc(var(--dp)*16)] lg:-top-[calc(var(--dp)*16)] lg:size-[calc(var(--dp)*84)]" />
          <div className="relative border-2 border-ink bg-ivory/70 px-6 py-8 shadow-hard sm:px-10 lg:px-[calc(var(--dp)*64)] lg:py-[calc(var(--dp)*56)]">
            <h2 className="sr-only">{content.title}</h2>
            {content.sections.map((section, i) => {
              return (
                <Fragment key={i}>
                  {section.heading && (
                    <h3
                      data-legal-heading
                      className="mb-5 mt-12 flex items-center gap-4 font-poster text-[1.7rem] font-normal not-italic uppercase leading-none text-ink first:mt-0 lg:mb-[calc(var(--dp)*24)] lg:mt-[calc(var(--dp)*56)] lg:text-[calc(var(--dp)*36)]"
                    >
                      <span aria-hidden className="grid size-10 shrink-0 -rotate-3 place-items-center bg-yellow font-display text-[1rem] font-extrabold not-italic shadow-hard-sm lg:size-[calc(var(--dp)*48)] lg:text-[max(14px,calc(var(--dp)*18))]">
                        {String(numbers[i]).padStart(2, '0')}
                      </span>
                      <span className="overflow-hidden pb-[0.05em]">
                        <span data-legal-heading-text className="block">
                          {section.heading}
                        </span>
                      </span>
                    </h3>
                  )}
                  <div className="space-y-5 lg:space-y-[calc(var(--dp)*22)]">
                    {section.blocks.map((block, j) => (
                      <Block key={j} block={block} />
                    ))}
                  </div>
                </Fragment>
              );
            })}
          </div>
        </article>
      </div>
    </section>
  );
}

const TEXT = 'font-display text-[1rem] font-medium leading-[1.7] text-[#2b2a27] lg:text-[max(15px,calc(var(--dp)*17.5))]';

function Block({ block }: { block: LegalBlock }) {
  if (block.kind === 'p') {
    return (
      <p data-legal-text data-anim-hide className={TEXT}>
        {block.text}
      </p>
    );
  }
  if (block.kind === 'links') {
    return (
      <div className={TEXT}>
        <p data-legal-text data-anim-hide>
          {block.text}
        </p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {block.links.map((link) => (
            <a key={link.href} href={link.href} className="link-underline break-all font-bold text-[#168961]">
              {link.label}
            </a>
          ))}
        </p>
      </div>
    );
  }
  return (
    <div className={cn(TEXT, 'border-l-4 border-yellow pl-4')}>
      <p data-legal-text data-anim-hide>
        <strong className="font-bold text-[#168961]">{block.lead}</strong> {block.text}
      </p>
      <p className="mt-2 flex flex-col gap-1">
        {block.lines.map((line) => (
          <a key={line.href} href={line.href} className="link-underline w-fit font-bold">
            {line.label}
          </a>
        ))}
      </p>
    </div>
  );
}

type Cleanup = () => void;
const reveal = (trigger: Element) => ({ trigger, start: 'top 88%', toggleActions: 'play none none none' }) as ScrollTrigger.Vars;

/** One entry per page; each returns the cleanups for the splits it made. */
const ANIMATIONS: Record<LegalAnimation, (text: HTMLElement[], headings: HTMLElement[]) => Cleanup[]> = {
  /** Privacy: words rise out of a soft blur, paragraph by paragraph. */
  'blur-words': (text, headings) => {
    headings.forEach((h) =>
      gsap.from(h.querySelector('[data-legal-heading-text]'), { yPercent: 110, duration: 0.8, ease: EASE.outSoft, scrollTrigger: reveal(h) }),
    );
    return text.map((p) => {
      const split = SplitText.create(p, { type: 'words' });
      gsap.from(split.words, {
        autoAlpha: 0,
        y: 14,
        filter: 'blur(8px)',
        duration: 0.7,
        ease: EASE.outSoft,
        stagger: 0.012,
        scrollTrigger: reveal(p),
        onComplete: () => gsap.set(split.words, { clearProps: 'filter' }),
      });
      return () => split.revert();
    });
  },

  /** Terms: each line slides up out of its own mask; headings wipe in from the left. */
  'mask-lines': (text, headings) => {
    headings.forEach((h) => {
      const badge = h.firstElementChild;
      gsap.from(badge, { scale: 0, rotate: -40, duration: 0.6, ease: 'back.out(2)', scrollTrigger: reveal(h) });
      gsap.from(h.querySelector('[data-legal-heading-text]'), { clipPath: 'inset(0 100% 0 0)', x: -20, duration: 0.9, ease: EASE.out, scrollTrigger: reveal(h) });
    });
    return text.map((p) => {
      const split = SplitText.create(p, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, { yPercent: 105, duration: 0.85, ease: EASE.out, stagger: 0.07, scrollTrigger: reveal(p) }),
      });
      return () => split.revert();
    });
  },

  /** Refund: words start as faint ink and light up as you read down; heading letters drop in. */
  'scrub-words': (text, headings) => {
    const cleanups: Cleanup[] = headings.map((h) => {
      const split = SplitText.create(h.querySelector('[data-legal-heading-text]'), { type: 'chars' });
      gsap.from(split.chars, { yPercent: -90, rotate: -12, autoAlpha: 0, duration: 0.55, ease: 'back.out(2.2)', stagger: 0.025, scrollTrigger: reveal(h) });
      return () => split.revert();
    });
    text.forEach((p) => {
      const split = SplitText.create(p, { type: 'words' });
      gsap.fromTo(
        split.words,
        { opacity: 0.14 },
        { opacity: 1, ease: 'none', stagger: 0.05, scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 55%', scrub: 0.6 } },
      );
      cleanups.push(() => split.revert());
    });
    return cleanups;
  },
};
