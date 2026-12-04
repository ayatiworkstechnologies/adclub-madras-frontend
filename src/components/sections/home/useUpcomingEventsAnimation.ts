'use client';

import type { RefObject } from 'react';
import { EASE, MEDIA, gsap, useGSAP } from '@/components/animations/gsap';
import { LINE_MASK } from './useAdvertisingDnaAnimation';

export function useUpcomingEventsAnimation(scope: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const root = scope.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add({ motion: MEDIA.motion, desktop: MEDIA.desktop }, (ctx) => {
      const { motion, desktop } = ctx.conditions as Record<string, boolean>;
      if (!motion) { root.classList.add('is-anim-ready'); return; }
      const masks = q('[data-story-mask]');
      const lines = q('[data-story-line]');
      const word = q('[data-outline-word]');
      const block = q('[data-outline-highlight]');
      const mascot = q('[data-ue-mascot]');
      const copy = q('[data-ue-reveal]');
      const cta = q('[data-ue-cta]');
      gsap.set(masks, { clipPath: LINE_MASK });
      gsap.set(lines, { yPercent: 112, autoAlpha: 0 });
      gsap.set(word, { clipPath: 'inset(-25% 100% -25% -10%)', skewX: -8 });
      gsap.set(block, { xPercent: -24, yPercent: 8, rotate: -14, scale: 0.8, autoAlpha: 0, transformOrigin: '50% 60%' });
      gsap.set(mascot, { rotation: 16, yPercent: -10, autoAlpha: 0, transformOrigin: '78% 4%' });
      gsap.set(copy, { y: 22, autoAlpha: 0 });
      gsap.set(cta, { y: 16, autoAlpha: 0 });
      root.classList.add('is-anim-ready');
      gsap.timeline({ defaults: { ease: EASE.outSoft }, scrollTrigger: { trigger: root, start: desktop ? 'top 80%' : 'top 85%', toggleActions: 'play none none reverse' } })
        .to(lines, { yPercent: 0, autoAlpha: 1, duration: 1, ease: EASE.out }, 0)
        .to(word, { clipPath: 'inset(-25% -10% -25% -10%)', skewX: 0, duration: 0.95, ease: EASE.inOut }, 0.25)
        .to(block, { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 0.85, ease: 'power3.out' }, 0.5)
        .to(mascot, { autoAlpha: 1, duration: 0.3 }, 0.35)
        .to(mascot, { rotation: 0, yPercent: 0, duration: 1.1, ease: 'power2.out' }, 0.35)
        .to(copy, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.5)
        .set(masks, { clipPath: 'none' }, 1.4);
      gsap.to(cta, { y: 0, autoAlpha: 1, duration: 0.8, ease: EASE.outSoft, scrollTrigger: { trigger: cta[0] ?? root, start: 'top 96%', toggleActions: 'play none none reverse' } });
    });
    return () => mm.revert();
  }, { scope });
}
