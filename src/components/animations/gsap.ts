'use client';

import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

/**
 * Single GSAP entry point. Import gsap, ScrollTrigger and useGSAP from here so
 * plugins are registered exactly once, on the client only.
 */
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, SplitText, useGSAP);
  gsap.defaults({ ease: 'expo.out', duration: 1 });
  // Mobile URL-bar show/hide resizes the viewport; don't refresh triggers for it.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

/** Easing vocabulary shared by every animated component. */
export const EASE = {
  out: 'expo.out',
  outSoft: 'power3.out',
  inOut: 'power3.inOut',
  in: 'power3.in',
  float: 'sine.inOut',
} as const;

/** gsap.matchMedia() conditions used across the site. */
export const MEDIA = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  /** Desktop composition breakpoint (matches Tailwind `lg`). */
  desktop: '(min-width: 1024px)',
  /** Real mouse/trackpad: enables magnetic and mouse-follow effects. */
  finePointer: '(hover: hover) and (pointer: fine)',
} as const;

export { gsap, MotionPathPlugin, ScrollTrigger, SplitText, useGSAP };
