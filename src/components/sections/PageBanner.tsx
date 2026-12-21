'use client';

import { Fragment, useRef } from 'react';
import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import type { PageBannerContent } from '@/types/about';
import type { ImageAsset } from '@/types/homepage';
import { isDraftFile } from '@/lib/cms/media';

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
 * `--dp`, set on the page wrapper). Below 768px, banners with a portrait
 * `mobileImage` (artboard 420 × 600, scaled by `--mp`) keep the text on the
 * artwork: eyebrow and headline at the top, tagline at the foot, no breadcrumb.
 * Without one, the text stacks on the paper above the cropped wide artwork.
 */
export function PageBanner({
  content,
  className,
  taglineClassName,
  pageHeading = true,
}: {
  content: PageBannerContent;
  className?: string;
  /**
   * The headline is the page's `h1`. Detail pages (one event, one album) set this to false:
   * their own title is the `h1`, and the banner's headline becomes a paragraph that looks the same.
   */
  pageHeading?: boolean;
  /** Replaces the tagline's default md+ position (top right, its longest line ending on the content edge). */
  taglineClassName?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const Headline = pageHeading ? 'h1' : 'p';
  const headlineText = content.headingLines.join(' ');
  const crumbs = content.breadcrumbs;
  const mobile = content.mobileImage;
  const headings = content.mobileHeadingLines
    ? [
        { lines: content.mobileHeadingLines, className: 'md:hidden' },
        { lines: content.headingLines, className: 'max-md:hidden' },
      ]
    : [{ lines: content.headingLines, className: '' }];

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
        .from(q('[data-banner-line]'), { yPercent: 130, duration: 0.8, stagger: 0.1 }, 0.15)
        .from(q('[data-banner-fade]'), { y: 14, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.35);
    });
    mm.add(MEDIA.reduce, () => el.classList.add('is-anim-ready'));
    return () => mm.revert();
  }, { scope: root });

  return (
    <section ref={root} data-anim-scope aria-labelledby="page-banner-title" className={`relative isolate flex flex-col overflow-hidden [--mp:calc(min(100cqw,34rem)/420)] md:block md:h-[calc(var(--dp)*600)] ${className ?? ''}`}>
      {/* Artwork: the 1440 composition from 768px (centred, edges faded into the page paper on wider screens). Below 768px: the portrait `mobileImage` behind the text when given, otherwise a panel under the text with the wide artwork cropped to the mascot. */}
      <div
        data-banner-art
        className={`relative order-last overflow-hidden md:absolute md:inset-y-0 md:left-1/2 md:aspect-auto md:w-full md:max-w-[1440px] md:-translate-x-1/2 min-[1441px]:[mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)] ${
          mobile ? 'max-md:mx-auto max-md:aspect-[420/600] max-md:w-full max-md:max-w-[34rem] min-[545px]:max-md:[mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]' : 'aspect-[4/3] max-md:mt-5 sm:aspect-[16/9]'
        }`}
      >
        {mobile ? (
          <ArtDirected wide={content.image} portrait={mobile} />
        ) : (
          <Image
            src={content.image.src}
            alt={content.image.alt}
            width={content.image.width}
            height={content.image.height}
            priority
            unoptimized={isDraftFile(content.image.src)}
            sizes="100vw"
            className="size-full object-cover object-[66%_50%] md:object-center"
          />
        )}
      </div>

      <div
        className={`about-frame z-10 md:absolute md:inset-0 md:pt-0 ${
          mobile ? 'max-md:absolute max-md:inset-0 max-md:max-w-[34rem]! max-md:px-[calc(var(--mp)*36)]!' : 'relative pt-8 sm:pt-12'
        }`}
      >
        {content.eyebrow && (
        <p
          data-banner-fade
          data-anim-hide
          className={`font-display font-light leading-none tracking-[0.013em] text-[#333] md:absolute md:top-[calc(var(--dp)*155.6)] md:text-[max(17px,calc(var(--dp)*26))] ${
            mobile ? 'max-md:absolute max-md:top-[calc(var(--mp)*94)] max-md:text-[calc(var(--mp)*18)]' : 'max-md:text-[17px]'
          }`}
        >
          {content.eyebrow}
        </p>
        )}

        {/* HEADLINE sets every property the base `h1` style would, so both elements look the same. */}
        <Headline id="page-banner-title" aria-label={pageHeading ? headlineText : undefined} className={`${HEADLINE} ${
            mobile ? 'max-md:absolute max-md:top-[calc(var(--mp)*125)] max-md:text-[calc(var(--mp)*47)]' : 'max-md:mt-3 max-md:text-[clamp(3.25rem,15vw,5.5rem)]'
          } md:absolute md:top-[calc(var(--dp)*195.3)] md:text-[calc(var(--dp)*126)]`}>
          {headings.map(({ lines, className: visibility }) => (
            <span key={visibility} aria-hidden className={`block ${visibility}`}>
              {lines.map((line) => (
                <span key={line} className="-mb-[0.22em] block overflow-hidden whitespace-nowrap pb-[0.22em] pr-[0.12em]">
                  <span data-banner-line data-anim-hide className="block">{line}</span>
                </span>
              ))}
            </span>
          ))}
          {/* A paragraph cannot take aria-label, so its words are given to screen readers here. */}
          {!pageHeading && <span className="sr-only">{headlineText}</span>}
        </Headline>

        {content.tagline && (
        <p
          data-banner-fade
          data-banner-tagline
          data-anim-hide
          className={`font-hand font-medium text-ink md:absolute md:whitespace-pre-line md:text-[max(16px,calc(var(--dp)*33))] md:leading-[1.07] ${
            mobile ? 'max-md:absolute max-md:top-[calc(var(--mp)*528)] max-md:text-[calc(var(--mp)*21)] max-md:leading-none' : 'max-md:mt-4 max-md:text-[22px] max-md:leading-none'
          } ${taglineClassName ?? 'md:right-[clamp(20px,5.556vw,80px)] md:top-[calc(var(--dp)*121)]'}`}
        >
          {content.tagline}
        </p>
        )}

        <nav data-banner-fade data-anim-hide aria-label="Breadcrumb" className={`${mobile ? 'max-md:hidden' : 'max-md:mt-6'} md:absolute md:top-[calc(var(--dp)*500.7)]`}>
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

/**
 * The wide artwork from 768px and the portrait one below, both resized by Next.js. Only the
 * picture the screen needs is downloaded, first in line (the banner is usually the largest paint).
 */
function ArtDirected({ wide, portrait }: { wide: ImageAsset; portrait: ImageAsset }) {
  const look = (image: ImageAsset, sizes: string) =>
    getImageProps({ src: image.src, alt: wide.alt, width: image.width, height: image.height, sizes, unoptimized: isDraftFile(image.src), fetchPriority: 'high', loading: 'eager' }).props;
  const { srcSet: wideSet, ...img } = look(wide, '100vw');
  const { srcSet: portraitSet } = look(portrait, '(max-width: 767px) min(100vw, 34rem)');
  return (
    <picture className="block size-full">
      <source media="(min-width: 768px)" srcSet={wideSet ?? wide.src} sizes="100vw" />
      <source media="(max-width: 767px)" srcSet={portraitSet ?? portrait.src} sizes="(max-width: 767px) min(100vw, 34rem)" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- `alt` comes with the props. */}
      <img {...img} className="size-full object-contain md:object-cover md:object-center" />
    </picture>
  );
}
