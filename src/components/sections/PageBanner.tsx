'use client';

import { Fragment, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import type { PageBannerContent } from '@/types/about';

const dp = (value: number) => `calc(var(--dp) * ${value})`;

/** Green headline with the design's thin white outline drawn outside the letters. */
const HEADLINE =
  'font-display font-extrabold italic normal-case leading-[0.944] tracking-normal text-[#168961] [paint-order:stroke_fill] [-webkit-text-stroke:4px_#fff] md:[-webkit-text-stroke:max(2.5px,calc(var(--dp)*4))_#fff]';

/**
 * Inner-page banner (artboard 1440 × 600): the yellow swoosh + mascot artwork
 * full-bleed, with the eyebrow, two-line headline and breadcrumb on the paper
 * at the left and the handwritten tagline at the top right.
 *
 * From 768px the text sits on the artwork at its design positions (scaled by
 * `--dp`, set on the page wrapper). Below 768px the text stacks on the paper
 * and the artwork follows, cropped to the mascot.
 */
export function PageBanner({ content, className }: { content: PageBannerContent; className?: string }) {
  const root = useRef<HTMLElement>(null);
  const crumbs = content.breadcrumbs;

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MEDIA.motion, () => {
      el.classList.add('is-anim-ready');
      gsap
        .timeline({ defaults: { ease: EASE.outSoft }, delay: 0.1 })
        .from(q('[data-banner-art]'), { scale: 1.04, autoAlpha: 0, duration: 1.1 })
        .from(q('[data-banner-line]'), { yPercent: 105, duration: 0.8, stagger: 0.1 }, 0.15)
        .from(q('[data-banner-fade]'), { y: 14, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.35);
    });
    mm.add(MEDIA.reduce, () => el.classList.add('is-anim-ready'));
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} data-anim-scope aria-labelledby="page-banner-title" className={`relative isolate flex flex-col overflow-hidden md:block md:h-[calc(var(--dp)*600)] ${className ?? ''}`}>
      {/* Artwork: the 1440 composition from 768px (centred, edges faded into the page paper on wider screens); a cropped panel under the text below 768px. */}
      <div data-banner-art className="relative order-last aspect-[4/3] overflow-hidden max-md:mt-5 sm:aspect-[16/9] md:absolute md:inset-y-0 md:left-1/2 md:aspect-auto md:w-full md:max-w-[1440px] md:-translate-x-1/2 min-[1441px]:[mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
        <Image
          src={content.image.src}
          alt={content.image.alt}
          width={content.image.width}
          height={content.image.height}
          priority
          sizes="100vw"
          className="size-full object-cover object-[66%_50%] md:object-center"
        />
      </div>

      <div className="about-frame relative pt-8 sm:pt-12 md:absolute md:inset-0 md:pt-0">
        <p
          data-banner-fade
          data-anim-hide
          className="font-display font-light leading-none tracking-[0.013em] text-[#333] md:absolute md:top-[calc(var(--dp)*155.6)]"
          style={{ fontSize: `max(17px, ${dp(26)})` }}
        >
          {content.eyebrow}
        </p>

        <h1 id="page-banner-title" aria-label={content.headingLines.join(' ')} className={`${HEADLINE} mt-3 text-[clamp(3.25rem,15vw,5.5rem)] md:absolute md:mt-0 md:top-[calc(var(--dp)*195.3)] md:text-[calc(var(--dp)*126)]`}>
          {content.headingLines.map((line) => (
            <span key={line} aria-hidden className="block overflow-hidden pb-[0.06em] pr-[0.12em] -mb-[0.06em]">
              <span data-banner-line data-anim-hide className="block">{line}</span>
            </span>
          ))}
        </h1>

        <p
          data-banner-fade
          data-anim-hide
          className="mt-4 font-hand font-medium leading-none text-ink md:absolute md:mt-0 md:top-[calc(var(--dp)*131)] md:left-[calc(50%+var(--dp)*317)]"
          style={{ fontSize: `max(22px, ${dp(33)})` }}
        >
          {content.tagline}
        </p>

        <nav data-banner-fade data-anim-hide aria-label="Breadcrumb" className="mt-6 md:absolute md:mt-0 md:top-[calc(var(--dp)*500.7)]">
          <ol className="flex flex-wrap items-center font-display font-bold leading-none text-ink" style={{ fontSize: `max(14px, ${dp(17.5)})`, columnGap: `max(14px, ${dp(20)})` }}>
            {crumbs.map((crumb, index) => {
              const current = index === crumbs.length - 1;
              return (
                <Fragment key={crumb.label}>
                  {index > 0 && (
                    <li aria-hidden className="flex">
                      <svg viewBox="0 0 8 14" className="h-[0.82em] w-auto" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M1 1l6 6-6 6" />
                      </svg>
                    </li>
                  )}
                  <li>
                    {current || !crumb.href ? (
                      <span aria-current={current ? 'page' : undefined}>{crumb.label}</span>
                    ) : (
                      <Link href={crumb.href} className="link-underline">{crumb.label}</Link>
                    )}
                  </li>
                </Fragment>
              );
            })}
          </ol>
        </nav>
      </div>
    </section>
  );
}
