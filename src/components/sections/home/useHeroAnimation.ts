'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, ScrollTrigger, useGSAP } from '@/components/animations/gsap';
import { COLLAGE_PIECES } from './HeroCollage';

/**
 * Hero choreography.
 *
 *  1. Intro (once): green sun rises, heading lines rise out of their masks,
 *     the yellow tab snaps onto "YEARS", the collage is assembled piece by
 *     piece, then the handwritten line and brush stroke are "written" in.
 *  2. Idle: green sun and tab float gently.
 *  3. Pointer (desktop, fine pointer): collage, sun, tab and brush drift on
 *     separate depths.
 *  4. Scroll (scrub): multi-layer parallax that hands off to the next section.
 *
 * Everything is scoped to the section and reverted on unmount (useGSAP +
 * matchMedia). With prefers-reduced-motion nothing animates and the final
 * composition is shown immediately.
 */
export function useHeroAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(
        {
          motion: MEDIA.motion,
          reduce: MEDIA.reduce,
          desktop: MEDIA.desktop,
          fine: MEDIA.finePointer,
        },
        (ctx) => {
          const { motion, desktop, fine } = ctx.conditions as Record<string, boolean>;

          if (!motion) {
            gsap.set(q('[data-collage-piece]'), { autoAlpha: 0 });
            root.classList.add('is-anim-ready');
            return;
          }

          /* ---------------- 1. Intro ---------------- */
          const lines = q('[data-hero-line-inner]');
          const tab = q('[data-hero-tab]');
          const circle = q('[data-hero-circle]');
          const desc = q('[data-hero-desc]');
          const swash = q('[data-hero-swash]');
          const collage = q('[data-hero-collage]');
          const base = q('[data-collage-base]');

          // `y: 0` clears a pixel offset GSAP can parse from a previous run (route restored on browser back/forward).
          gsap.set(lines, { y: 0, yPercent: 118, rotate: 2.5, transformOrigin: '0% 100%', autoAlpha: 1 });
          gsap.set(tab, { scaleY: 0, transformOrigin: '50% 100%' });
          gsap.set(circle, { y: 0, scale: 0.2, yPercent: -30, autoAlpha: 1 });
          gsap.set(desc, { clipPath: 'inset(-20% 100% -20% 0%)', autoAlpha: 1 });
          gsap.set(swash, { clipPath: 'inset(0% 100% 0% 0%)', autoAlpha: 1 });
          gsap.set(collage, { y: 0, scale: 1.08, yPercent: 4, transformOrigin: '60% 70%' });
          root.classList.add('is-anim-ready');

          const tl = gsap.timeline({ defaults: { ease: EASE.out }, delay: 0.15 });
          tl.to(circle, { scale: 1, yPercent: 0, duration: 1.6 }, 0)
            .to(lines, { yPercent: 0, rotate: 0, duration: 1.25, stagger: 0.11 }, 0.2)
            .to(tab, { scaleY: 1, duration: 0.7, ease: 'back.out(2.2)' }, 0.75)
            .to(collage, { scale: 1, yPercent: 0, duration: 2, ease: 'expo.out' }, 0.3);

          if (desktop) {
            // Assemble the collage from clip-path windows, then hand over to the base image.
            const pieces = COLLAGE_PIECES.map((p) => ({ ...p, el: q(`[data-collage-piece="${p.id}"]`) }));
            const timing: Record<string, [number, number]> = {
              swoosh: [0.35, 1.0],
              building: [0.5, 1.25],
              eye: [0.75, 1.3],
              clapper: [1.05, 0.95],
            };
            pieces.forEach(({ id, el, from, to }) => {
              const [at, dur] = timing[id];
              tl.fromTo(el, { clipPath: from, autoAlpha: 1 }, { clipPath: to, duration: dur, ease: EASE.inOut }, at);
            });
            tl.fromTo(base, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'none' }, 1.75).set(
              pieces.map((p) => p.el),
              { autoAlpha: 0 },
            );
          } else {
            tl.fromTo(
              base,
              { clipPath: 'inset(100% 0% 0% 0%)', autoAlpha: 1 },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: EASE.inOut },
              0.45,
            );
          }

          tl.to(desc, { clipPath: 'inset(-20% 0% -20% 0%)', duration: 1.4, ease: 'power2.inOut' }, 0.95).to(
            swash,
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power2.inOut' },
            1.9,
          );

          /* ---------------- 2. Idle float ---------------- */
          // Created up front (inside the context, so they are reverted on unmount) and started by the intro.
          const idle = [
            gsap.to(q('[data-float="circle"]'), {
              y: 10,
              rotate: 4,
              duration: 4.5,
              ease: EASE.float,
              yoyo: true,
              repeat: -1,
              paused: true,
            }),
            gsap.to(tab, { rotate: 2.5, duration: 3.2, ease: EASE.float, yoyo: true, repeat: -1, paused: true }),
          ];
          tl.add(() => idle.forEach((t) => t.play()));

          /* ---------------- 3. Pointer depth (desktop + fine pointer) ---------------- */
          let onMove: ((e: PointerEvent) => void) | null = null;
          if (desktop && fine) {
            const depth = (sel: string, x: number, y: number) => {
              const el = q(sel)[0];
              if (!el) return null;
              return {
                x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3.out' }),
                y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3.out' }),
                dx: x,
                dy: y,
              };
            };
            const layers = [
              depth('[data-mouse="collage"]', -16, -10),
              depth('[data-mouse="circle"]', 26, 16),
              depth('[data-mouse="swash"]', 8, 4),
            ].filter((l): l is NonNullable<typeof l> => l !== null);

            onMove = (e: PointerEvent) => {
              const r = root.getBoundingClientRect();
              const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
              const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
              layers.forEach((l) => {
                l.x(nx * l.dx);
                l.y(ny * l.dy);
              });
            };
            root.addEventListener('pointermove', onMove);
          }

          /* ---------------- 4. Scroll parallax / hand-off ---------------- */
          const scroll = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom top',
              scrub: desktop ? 0.6 : true,
            },
          });
          scroll
            .to(q('[data-parallax="text"]'), { yPercent: desktop ? -22 : -10, autoAlpha: 0.15 }, 0)
            .to(q('[data-parallax="collage"]'), { yPercent: desktop ? 16 : 8, scale: desktop ? 1.06 : 1.03 }, 0)
            .to(q('[data-parallax="circle"]'), { yPercent: desktop ? 45 : 25 }, 0);

          return () => {
            if (onMove) root.removeEventListener('pointermove', onMove);
          };
        },
      );

      // Images/fonts can shift layout after hydration; keep trigger positions correct.
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener('load', refresh, { once: true });

      return () => {
        mm.revert();
        window.removeEventListener('load', refresh);
      };
    },
    { scope },
  );
}
