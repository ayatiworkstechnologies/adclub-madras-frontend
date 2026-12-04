'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { LINE_MASK } from './useAdvertisingDnaAnimation';

/**
 * Membership editorial reveal (plays on enter, reverses when scrolled back above):
 *
 *   1. "DON'T JUST" rises out of its line mask.
 *   2. "DISRUPT," is wiped in on its own (hollow letters stay hollow).
 *   3. The yellow block slides, turns and scales into place behind it (no overshoot).
 *   4. "DO IT WITH", then "DISTINCTION." rise.
 *   5. The description and the two CTAs rise in early, while the headline settles.
 *   6. The blob-framed photograph opens with a directional mask, a small
 *      scale/turn and a photo zoom-out.
 *
 * Scroll-linked extra (scrubbed): the photograph drifts slightly against the
 * scroll. The paper artwork is driven by <MembershipArtworkAnimation />.
 * Below 1024px the copy and the photograph get their own triggers since they
 * stack further down. Reduced motion: nothing is hidden or moved.
 */
export function useMembershipAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add({ motion: MEDIA.motion, desktop: MEDIA.desktop, tablet: '(min-width: 768px)' }, (ctx) => {
        const { motion, desktop, tablet } = ctx.conditions as Record<string, boolean>;
        if (!motion) {
          root.classList.add('is-anim-ready');
          return;
        }
        const k = desktop ? 1 : tablet ? 0.7 : 0.5;
        const masks = q('[data-story-mask]');
        const lines = q('[data-story-line]');
        const word = q('[data-outline-word]');
        const block = q('[data-outline-highlight]');
        const copy = q('[data-mb-reveal]');
        const ctas = q('[data-mb-cta]');
        const illus = q('[data-mb-illus]');
        const photo = q('[data-mb-illus-photo]');
        const drift = q('[data-mb-illus-drift]');

        gsap.set(masks, { clipPath: LINE_MASK });
        gsap.set(lines, { y: 0, yPercent: 112, autoAlpha: 0 });
        gsap.set(word, { clipPath: 'inset(-25% 100% -25% -10%)', skewX: -8 });
        gsap.set(block, { x: 0, y: 0, xPercent: -24, yPercent: 8, rotate: -14, scale: 0.8, autoAlpha: 0, transformOrigin: '50% 60%' });
        gsap.set([...copy, ...ctas], { y: 26, autoAlpha: 0 });
        gsap.set(illus, { clipPath: 'inset(0% 0% 0% 100%)', scale: 0.9, rotation: 6 * k, transformOrigin: '70% 50%' });
        gsap.set(photo, { scale: 1.16 });
        root.classList.add('is-anim-ready');

        const enter = (trigger: Element, start: string) =>
          gsap.timeline({
            defaults: { ease: EASE.outSoft },
            scrollTrigger: { trigger, start, toggleActions: 'play none none reverse' },
          });

        const head = enter(root, desktop ? 'top 72%' : 'top 82%');
        head
          .to(lines[0] ?? [], { yPercent: 0, autoAlpha: 1, duration: 1, ease: EASE.out }, 0)
          .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', skewX: 0, duration: 0.95, ease: EASE.inOut }, 0.28)
          .to(block, { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 0.85, ease: 'power3.out' }, 0.58)
          .to(lines.slice(1), { yPercent: 0, autoAlpha: 1, duration: 1, stagger: 0.16, ease: EASE.out }, 0.42)
          .set(masks, { clipPath: 'none' }, 1.6);

        // Copy and CTAs: same timeline on desktop, their own trigger when stacked.
        const copyTl = desktop ? head : enter(q('[data-mb-copy]')[0] ?? root, 'top 88%');
        copyTl
          .to(copy, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12 }, desktop ? 0.6 : 0)
          .to(ctas, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.1 }, desktop ? 0.78 : 0.18);

        const illusTl = desktop ? head : enter(illus[0] ?? root, 'top 92%');
        illusTl
          .to(illus, { clipPath: 'inset(-6% -6% -6% -6%)', duration: 1.1, ease: EASE.inOut }, desktop ? 0.5 : 0.2)
          .to(illus, { scale: 1, rotation: 0, duration: 1.2, ease: 'power3.out' }, desktop ? 0.5 : 0.2)
          .to(photo, { scale: 1, duration: 1.5, ease: EASE.out }, desktop ? 0.6 : 0.3);

        // Restrained scroll parallax on the photograph.
        gsap.fromTo(
          drift,
          { y: 14 * k, rotation: 1.2 },
          {
            y: -14 * k,
            rotation: -1.2,
            ease: 'none',
            scrollTrigger: { trigger: drift[0] ?? root, start: 'top bottom', end: 'bottom top', scrub: desktop ? 0.8 : true, invalidateOnRefresh: true },
          },
        );
      });

      return () => mm.revert();
    },
    { scope },
  );
}
