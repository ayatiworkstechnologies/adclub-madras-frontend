'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { deckSlot } from './HighlightDeck';

/**
 * Heartbeat of Creativity choreography (scroll-driven, Lenis-synced through
 * the shared ScrollTrigger setup):
 *
 *  1. Hand-off from the hero: torn green strip unrolls from the left and the
 *     yellow shape swells in from the right edge, scrubbed to the section's entry.
 *  2. Kinetic headline: lines rise out of their masks with a slight lateral
 *     stagger; "HEARTBEAT" is wiped in separately and its tab snaps on; the
 *     starburst bursts in.
 *  3. Editorial: left intro + CTA rise in, the handwritten column is "written"
 *     left to right, then the deck deals in and the mascot walks on.
 *  4. Decorative "SINCE 1956." inks itself in as you scroll.
 *  5. Layered parallax, slow star rotation and a scroll-scrubbed card shuffle
 *     (tablet/desktop only; mobile keeps the static deck and lighter motion).
 */
export function useHeartbeatAnimation(scope: RefObject<HTMLElement | null>, cardCount: number, fillRatio: number) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: MEDIA.motion,
          desktop: MEDIA.desktop,
          tablet: '(min-width: 768px)',
        },
        (ctx) => {
          const { motion, desktop, tablet } = ctx.conditions as Record<string, boolean>;
          if (!motion) {
            root.classList.add('is-anim-ready');
            return;
          }

          const lines = q('[data-hb-line]');
          const word = q('[data-outline-word]');
          const tab = q('[data-outline-tab]');
          const star = q('[data-hb-star]');
          const reveal = q('[data-hb-reveal]');
          const editorial = q('[data-hb-editorial]');
          const cardsInner = q('[data-hb-card-inner]');
          const mascot = q('[data-hb-mascot]');
          const deco = q('[data-hb-deco]');
          const decoText = q('[data-hb-deco-text]');

          /* ---- initial states (GSAP owns them from here) ---- */
          gsap.set(lines, { yPercent: 115, x: (i: number) => (i % 2 ? -1 : 1) * (desktop ? 28 : 14), rotate: 2, autoAlpha: 1 });
          gsap.set(word, { clipPath: 'inset(-25% 100% -25% -10%)', skewX: -8 });
          gsap.set(tab, { scaleY: 0, transformOrigin: '50% 100%' });
          gsap.set(star, { scale: 0, rotate: -140, autoAlpha: 1 });
          gsap.set(reveal, { y: 32, autoAlpha: 0 });
          gsap.set(editorial, { clipPath: 'inset(-10% 100% -10% 0%)', autoAlpha: 1 });
          gsap.set(cardsInner, { y: 90, rotate: 10, autoAlpha: 0, transformOrigin: '50% 100%' });
          gsap.set(mascot, { xPercent: -70, rotate: -10, autoAlpha: 0, transformOrigin: '50% 100%' });
          gsap.set(deco, { y: 24, autoAlpha: 0 });
          root.classList.add('is-anim-ready');

          /* ---- 1. Shapes, scrubbed to the section entering ---- */
          gsap
            .timeline({
              defaults: { ease: 'none' },
              scrollTrigger: { trigger: root, start: 'top bottom', end: 'top 30%', scrub: 0.8 },
            })
            .fromTo(q('[data-hb-green]'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, 0)
            .fromTo(
              q('[data-hb-yellow]'),
              { scale: 0.35, xPercent: 45, rotate: 14, transformOrigin: '100% 50%' },
              { scale: 1, xPercent: 0, rotate: 0 },
              0.1,
            );

          /* ---- 2 + 3. Headline and editorial ---- */
          const tl = gsap.timeline({
            defaults: { ease: EASE.out },
            scrollTrigger: { trigger: root, start: 'top 68%', toggleActions: 'play none none reverse' },
          });
          tl.to(lines, { yPercent: 0, x: 0, rotate: 0, duration: 1.15, stagger: 0.12 }, 0)
            .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', skewX: 0, duration: 1.1, ease: EASE.inOut }, 0.18)
            .to(tab, { scaleY: 1, duration: 0.6, ease: 'back.out(2.2)' }, 0.85)
            .to(star, { scale: 1, rotate: 0, duration: 1.1, ease: 'back.out(1.8)' }, 0.55)
            .to(editorial, { clipPath: 'inset(-10% 0% -10% 0%)', duration: 1.8, ease: 'power2.inOut' }, 0.3)
            .to(reveal, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.12 }, 0.6)
            .to(cardsInner, { y: 0, rotate: 0, autoAlpha: 1, duration: 1.1, stagger: 0.12, ease: 'back.out(1.3)' }, 0.7)
            .to(deco, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.9)
            .to(mascot, { xPercent: 0, rotate: 0, autoAlpha: 1, duration: 1.2, ease: 'back.out(1.4)' }, 1.0);

          // Idle: the mascot sways on its feet (restrained, starts once it has arrived).
          tl.add(() => {
            gsap.to(q('[data-hb-float]'), { rotate: 3, duration: 1.8, ease: EASE.float, yoyo: true, repeat: -1 });
          });

          /* ---- 4. "SINCE 1956." inks in with scroll ---- */
          gsap.fromTo(
            decoText,
            { '--fill': '0%' },
            {
              '--fill': `${fillRatio * 100}%`,
              ease: 'none',
              scrollTrigger: { trigger: deco[0], start: 'top 92%', end: 'top 45%', scrub: 0.6 },
            },
          );

          /* ---- 5. Parallax + rotation ---- */
          const k = desktop ? 1 : tablet ? 0.6 : 0.3;
          const parallax = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: desktop ? 0.6 : true },
          });
          parallax
            .fromTo(q('[data-hb-parallax="green"]'), { yPercent: 8 * k }, { yPercent: -8 * k }, 0)
            .fromTo(q('[data-hb-parallax="yellow"]'), { yPercent: 14 * k, rotate: -5 * k }, { yPercent: -14 * k, rotate: 5 * k }, 0)
            .fromTo(q('[data-hb-parallax="star"]'), { y: 30 * k, rotate: 0 }, { y: -40 * k, rotate: desktop ? 75 : 30 }, 0)
            .fromTo(q('[data-hb-parallax="deco"]'), { xPercent: 6 * k }, { xPercent: -3 * k }, 0);
          if (tablet) {
            parallax.fromTo(q('[data-hb-parallax="deck"]'), { y: 60 * k }, { y: -60 * k }, 0);
          }

          /* ---- 5b. Card shuffle (tablet + desktop) ---- */
          const cards = q('[data-hb-card]');
          if (tablet && cards.length > 1) {
            const n = cardCount;
            const order = cards.map((_, i) => i); // order[slot] = card index; last slot = top
            cards.forEach((card, i) => gsap.set(card, { ...deckSlot(i, n), transformOrigin: '0% 0%', zIndex: i + 1 }));

            const shuffle = gsap.timeline({
              defaults: { ease: EASE.inOut, duration: 1 },
              scrollTrigger: {
                trigger: q('[data-hb-deck]')[0],
                start: 'top 62%',
                end: () => `+=${Math.round(window.innerHeight * 0.85)}`,
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            });

            for (let step = 0; step < n - 1; step++) {
              const at = step * 1.25;
              const topCard = cards[order[n - 1]];
              const bottom = deckSlot(0, n);
              // Top card flicks off to the left...
              shuffle.to(
                topCard,
                { xPercent: -58, yPercent: bottom.yPercent + 18, rotation: -38, scale: 0.9, duration: 0.5, ease: EASE.in },
                at,
              );
              // ...slides under the deck...
              order.forEach((cardIndex, slot) => {
                if (slot === n - 1) return;
                shuffle.set(cards[cardIndex], { zIndex: slot + 2 }, at + 0.5);
              });
              shuffle.set(topCard, { zIndex: 1 }, at + 0.5);
              // ...and settles in the bottom slot while the rest step up.
              shuffle.to(topCard, { ...bottom, duration: 0.5, ease: EASE.out }, at + 0.5);
              order.forEach((cardIndex, slot) => {
                if (slot === n - 1) return;
                shuffle.to(cards[cardIndex], { ...deckSlot(slot + 1, n), duration: 0.8 }, at + 0.2);
              });
              order.unshift(order.pop() as number);
            }
            // Hold the final arrangement briefly before the trigger ends.
            shuffle.to({}, { duration: 0.35 });
          }
        },
      );

      return () => mm.revert();
    },
    { scope },
  );
}
