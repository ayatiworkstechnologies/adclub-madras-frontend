'use client';

import Lenis from 'lenis';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from './gsap';

const LenisContext = createContext<Lenis | null>(null);

/** The active Lenis instance, or null when smooth scrolling is off (reduced motion, admin, member). */
export const useLenis = () => useContext(LenisContext);

/**
 * Lenis smooth scrolling driven by the GSAP ticker so ScrollTrigger and Lenis
 * share one animation frame. Mounted only in the public route-group layout,
 * so the Admin CMS and Member Portal keep native scrolling.
 *
 * Disabled entirely for prefers-reduced-motion. Touch devices keep native
 * scrolling (Lenis' default `syncTouch: false`).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let instance: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    const start = () => {
      instance = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: { offset: 0 }, autoRaf: false });
      instance.on('scroll', ScrollTrigger.update);
      tick = (time: number) => instance?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      setLenis(instance);
      ScrollTrigger.refresh();
    };

    const stop = () => {
      if (tick) gsap.ticker.remove(tick);
      instance?.destroy();
      instance = null;
      tick = null;
      setLenis(null);
    };

    const onChange = () => (reduce.matches ? stop() : start());

    if (!reduce.matches) start();
    reduce.addEventListener('change', onChange);
    return () => {
      reduce.removeEventListener('change', onChange);
      stop();
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
