'use client';

import { useRef, type ReactNode } from 'react';
import { EASE, MEDIA, ScrollTrigger, gsap, useGSAP } from '@/components/animations/gsap';

/** Each element plays once when its top passes 85% of the viewport (kept alive; see note below). */
const START = 'top 85%';

/**
 * Scroll-in motion for the PGDA page. Sections stay server-rendered; this
 * wrapper reads `data-pg-reveal` hooks inside it and animates each when it
 * scrolls into view:
 *
 *  - heading   lines rise in one after another; the yellow block pops on
 *  - up        fade + rise (copy, notes, buttons, form)
 *  - stagger   the element's children rise in turn (stats, cards, lists)
 *  - pop       scale + slight twist in (club mark, fire blob)
 *  - drop      a print falls into place with a little overshoot
 *  - burst     the green starburst spins open, then turns slowly for ever
 *  - wipe / wipe-left   torn shapes paint in from the left / right
 *  - band      the faculty band opens from the middle
 *  `data-pg-count` numbers count up ("25+", "40,000+tax", "15"); years and "2×100%" stay put.
 *
 * Inside a `data-pg-group` every element plays when the group's top arrives. Use it
 * near the page end, where an element may never scroll up to its own start line.
 *
 * Elements are hidden before hydration via `data-anim-hide` (globals.css),
 * revealed at once under reduced motion. Triggers use play-once toggle
 * actions rather than `once: true`, which can break ScrollTrigger's refresh
 * when the page loads scrolled past several sections.
 */
export function PgdaMotion({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add(MEDIA.motion, () => {
        // First of all: `from` animates to the opacity it finds, and until now CSS holds it at 0.
        el.classList.add('is-anim-ready');
        const st = (node: Element) => ({ trigger: node.closest('[data-pg-group]') ?? node, start: START, toggleActions: 'play none none none' as const });

        el.querySelectorAll<HTMLElement>('[data-pg-reveal]').forEach((node) => {
          const type = node.dataset.pgReveal;
          switch (type) {
            case 'heading': {
              const lines = node.querySelectorAll('[data-pg-line]');
              const blocks = node.querySelectorAll('[data-outline-highlight]');
              gsap.set(blocks, { scale: 0, transformOrigin: '50% 100%' });
              gsap
                .timeline({ scrollTrigger: st(node), defaults: { ease: EASE.outSoft } })
                .from(lines, { yPercent: 55, autoAlpha: 0, duration: 0.8, stagger: 0.12 })
                .to(blocks, { scale: 1, duration: 0.55, ease: 'back.out(1.8)' }, 0.35);
              break;
            }
            case 'up':
              gsap.from(node, { y: 36, autoAlpha: 0, duration: 0.8, ease: EASE.outSoft, scrollTrigger: st(node) });
              break;
            case 'stagger':
              gsap.from(node.children, { y: 34, autoAlpha: 0, duration: 0.7, ease: EASE.outSoft, stagger: 0.09, scrollTrigger: st(node) });
              break;
            case 'pop':
              gsap.from(node, { scale: 0.82, rotate: -5, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.5)', scrollTrigger: st(node) });
              break;
            case 'drop':
              gsap.from(node, { y: -70, rotate: 9, autoAlpha: 0, duration: 1, ease: 'back.out(1.4)', scrollTrigger: st(node) });
              break;
            case 'burst':
              gsap.from(node, { scale: 0.2, rotate: -120, autoAlpha: 0, transformOrigin: '50% 50%', duration: 1.1, ease: 'back.out(1.3)', scrollTrigger: st(node) });
              gsap.to(node, { rotate: '+=360', duration: 90, ease: 'none', repeat: -1, delay: 1.1, transformOrigin: '50% 50%' });
              break;
            case 'wipe':
              gsap.fromTo(node, { clipPath: 'inset(-10% 100% -10% -10%)' }, { clipPath: 'inset(-10% -10% -10% -10%)', autoAlpha: 1, duration: 1.2, ease: 'power3.inOut', scrollTrigger: st(node) });
              break;
            case 'wipe-left':
              gsap.fromTo(node, { clipPath: 'inset(-10% -10% -10% 100%)' }, { clipPath: 'inset(-10% -10% -10% -10%)', autoAlpha: 1, duration: 1.2, ease: 'power3.inOut', scrollTrigger: st(node) });
              break;
            case 'band':
              gsap.fromTo(node, { clipPath: 'inset(50% 0% 50% 0%)' }, { clipPath: 'inset(-2% 0% -2% 0%)', autoAlpha: 1, duration: 1, ease: 'power3.inOut', scrollTrigger: st(node) });
              break;
          }
        });

        const restores: (() => void)[] = [];
        // Count-ups: "25+" -> 0..25 + "+", "40,000+tax" -> 0..40,000 + "+tax". Years and "2×100%" stay as they are.
        el.querySelectorAll<HTMLElement>('[data-pg-count]').forEach((node) => {
          const original = node.textContent ?? '';
          const match = original.trim().match(/^(\d[\d,]*)(\D*)$/);
          if (!match) return; // e.g. "2×100%": a number after the first, so leave it alone
          const target = Number(match[1].replace(/,/g, ''));
          if (target >= 1900 && target <= 2100) return; // years read better without counting
          const suffix = match[2];
          const textNode = [...node.childNodes].find((c) => c.nodeType === Node.TEXT_NODE && c.textContent?.trim());
          if (!textNode) return;
          const value = { n: 0 };
          const render = () => {
            textNode.textContent = `${Math.round(value.n).toLocaleString('en-IN')}${suffix}`;
          };
          render();
          ScrollTrigger.create({
            ...st(node),
            onEnter: () =>
              gsap.to(value, { n: target, duration: 1.6, ease: 'power2.out', onUpdate: render, onComplete: () => { textNode.textContent = original.trim(); } }),
          });
          restores.push(() => { textNode.textContent = original.trim(); });
        });

        // Put the real numbers back if this motion context is torn down (reduced motion switched on, unmount).
        return () => restores.forEach((restore) => restore());
      });

      mm.add(MEDIA.reduce, () => el.classList.add('is-anim-ready'));
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} data-anim-scope className={className}>
      {children}
    </div>
  );
}
