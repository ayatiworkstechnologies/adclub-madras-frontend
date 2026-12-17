'use client';

import { useRef, type RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { MaddysPencilAnimation } from '@/components/animations/MaddysPencilAnimation';
import type { HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { ArrowCta } from '@/components/ui/ArrowCta';
import type { ImageAsset, MaddysContent } from '@/types/homepage';
import { CREATIVITY_HIGHLIGHT, STORY_BAND_PATH } from './story-artwork';
import { StoryHeading } from './StoryHeading';
import { LINE_MASK } from './useAdvertisingDnaAnimation';

/** Yellow parallelogram behind "CREATIVITY" (em of the 96px word). */
const CREATIVITY_SHAPE: HighlightShape = { ...CREATIVITY_HIGHLIGHT, right: -0.169, top: -0.173 };

/**
 * "WHERE CREATIVITY EARNS RECOGNITION." — second half of the story.
 * Copy on the left; the scroll-driven pencil composition on the right
 * (<MaddysPencilAnimation />). The green band behind the headline is shared
 * with Advertising DNA and painted beneath both sections.
 */
/** `greenBand` (the old raster) is still passed by AdvertisingStory but the band is now drawn as a vector. */
export function Maddys({ content }: { content: MaddysContent; greenBand?: ImageAsset }) {
  const ref = useRef<HTMLElement>(null);
  useMaddysCopyAnimation(ref);

  return (
    <section ref={ref} data-anim-scope aria-labelledby="maddys-title" className="relative pb-2 pt-10 sm:pb-12 sm:pt-14 lg:h-[calc(var(--dp)*628)] lg:p-0">
      {/* Shared green torn-paper band: flows up behind Advertising DNA and down behind this headline. */}
      <div
        aria-hidden
        data-story-band
        className="pointer-events-none absolute left-0 top-[-27.2vw] -z-20 aspect-[2880/1599] w-[166vw] sm:top-[-11.5vw] sm:w-full lg:top-[calc(var(--dp)*-408.9)] lg:aspect-auto lg:h-[calc(var(--dp)*799.5)]"
      >
        {/* Vector band (same box as the old raster, so every breakpoint keeps its placement), shaped to the approved reference. */}
        <svg viewBox="0 0 1440 800" preserveAspectRatio="none" className="block size-full overflow-visible">
          <defs>
            <filter id="story-band-texture" x="-2%" y="-6%" width="104%" height="112%" colorInterpolationFilters="sRGB">
              {/* Torn paper edge */}
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={4} result="warp" />
              <feDisplacementMap in="SourceGraphic" in2="warp" scale="9" xChannelSelector="R" yChannelSelector="G" result="shape" />
              {/* Fine paper grain, kept inside the shape */}
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={8} result="grain" />
              <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 -0.03" result="specks" />
              <feComposite in="specks" in2="shape" operator="in" result="specksIn" />
              <feMerge>
                <feMergeNode in="shape" />
                <feMergeNode in="specksIn" />
              </feMerge>
            </filter>
          </defs>
          <path d={STORY_BAND_PATH} fill="#137856" filter="url(#story-band-texture)" />
        </svg>
      </div>

      <div className="container-frame relative lg:h-full lg:px-0">
        <div className="relative lg:absolute lg:left-[calc(var(--dp)*102)] lg:top-[calc(var(--dp)*66.6)] lg:w-[calc(var(--dp)*620)]">
          <StoryHeading
            id="maddys-title"
            text={content.headingText}
            lines={content.headingLines}
            shape={CREATIVITY_SHAPE}
            className="text-[clamp(2.3rem,9.6vw,4rem)] max-[374px]:text-[9.6vw] lg:text-[calc(var(--dp)*64)]"
          />
          <div className="mt-14 max-w-[38rem] space-y-[1.3em] sm:mt-10 font-display text-[1.0625rem] leading-[1.3] tracking-[0.011em] text-[#474746] lg:mt-[calc(var(--dp)*17)] lg:max-w-none lg:space-y-[calc(var(--dp)*22)] lg:text-[max(13px,calc(var(--dp)*18))] lg:leading-[1.222]">
            {content.paragraphs.map((p) => (
              <p key={p} data-maddys-reveal data-anim-hide>
                {p}
              </p>
            ))}
          </div>
          <div data-maddys-reveal data-anim-hide className="mt-9 lg:mt-[calc(var(--dp)*32)]">
            <ArrowCta cta={content.cta} frame="offset" />
          </div>
        </div>

        <MaddysPencilAnimation
          pencil={content.pencilImage}
          mascot={content.mascotImage}
          curvedText={content.curvedText}
          className="-mx-(--gutter) mt-0 sm:mt-4 md:mx-auto md:w-[min(100%,46rem)] lg:absolute lg:left-[calc(var(--dp)*600)] lg:top-[calc(var(--dp)*-20)] lg:mx-0 lg:mt-0 lg:w-[calc(var(--dp)*840)]"
        />
      </div>
    </section>
  );
}

/** Headline, copy and CTA entrance (the pencil has its own scrubbed timeline). */
function useMaddysCopyAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ motion: MEDIA.motion, desktop: MEDIA.desktop }, (ctx) => {
        const { motion, desktop } = ctx.conditions as Record<string, boolean>;
        if (!motion) {
          root.classList.add('is-anim-ready');
          return;
        }
        const masks = q('[data-story-mask]');
        const lines = q('[data-story-line]');
        const word = q('[data-outline-word]');
        const block = q('[data-outline-highlight]');
        const reveal = q('[data-maddys-reveal]');

        gsap.set(masks, { clipPath: LINE_MASK });
        gsap.set(lines, { y: 0, yPercent: 112, x: (i: number) => (i % 2 ? -1 : 1) * (desktop ? 24 : 12), rotate: 1.5, autoAlpha: 1 });
        gsap.set(word, { clipPath: 'inset(-25% 100% -25% -10%)', skewX: -8 });
        gsap.set(block, { rotate: 18, scale: 0.45, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set(reveal, { y: 28, autoAlpha: 0 });
        root.classList.add('is-anim-ready');

        gsap
          .timeline({
            defaults: { ease: EASE.out },
            scrollTrigger: { trigger: root, start: 'top 70%', toggleActions: 'play none none reverse' },
          })
          .to(lines, { yPercent: 0, x: 0, rotate: 0, duration: 1.1, stagger: 0.12 }, 0)
          .set(masks, { clipPath: 'none' }, 0.95)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', skewX: 0, duration: 1, ease: EASE.inOut }, 0.2)
          .to(block, { rotate: 0, scale: 1, autoAlpha: 1, duration: 0.8, ease: 'back.out(1.7)' }, 0.95)
          .to(reveal, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.12 }, 0.55);
      });

      return () => mm.revert();
    },
    { scope },
  );
}
