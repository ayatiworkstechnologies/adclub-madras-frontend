'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';

/**
 * Scroll-in reveal shared by the About section headlines built with
 * `AboutHeading`: solid words rise out of their masks, the hollow word wipes
 * up, its yellow block pops, then anything marked `[data-heading-extra]`
 * (sub-copy, tags, selects) fades up. Reduced motion shows everything at once.
 */
export function useHeadingReveal(root: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const section = root.current;
    if (!section) return;
    const q = gsap.utils.selector(section);
    const mm = gsap.matchMedia();
    mm.add(MEDIA.motion, () => {
      gsap.set(q('[data-about-rise]'), { yPercent: 110, autoAlpha: 1 });
      gsap.set(q('[data-outline-word]'), { clipPath: 'inset(100% -10% -20% -10%)', yPercent: 20 });
      gsap.set(q('[data-outline-highlight]'), { scale: 0, transformOrigin: '50% 100%' });
      gsap.set(q('[data-heading-extra]'), { y: 12, autoAlpha: 0 });
      section.classList.add('is-anim-ready');
      gsap
        // Not `once: true`: a once-trigger kills itself mid-refresh when the page loads (or jumps)
        // past several sections, which crashes ScrollTrigger's refresh loop. Play-once keeps it alive.
        .timeline({ scrollTrigger: { trigger: section, start: 'top 72%', toggleActions: 'play none none none' } })
        .to(q('[data-about-rise]'), { yPercent: 0, duration: 0.7, ease: EASE.outSoft })
        .to(q('[data-outline-word]'), { clipPath: 'inset(-20% -10% -20% -10%)', yPercent: 0, duration: 0.7, ease: EASE.outSoft }, 0.1)
        .to(q('[data-outline-highlight]'), { scale: 1, duration: 0.5, ease: 'back.out(1.6)' }, 0.35)
        .to(q('[data-heading-extra]'), { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.08 }, 0.25);
    });
    mm.add(MEDIA.reduce, () => section.classList.add('is-anim-ready'));
    return () => mm.revert();
  }, { scope: root });
}
