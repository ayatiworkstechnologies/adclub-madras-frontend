'use client';

import { useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { gsap, MEDIA, useGSAP } from './gsap';

interface MagneticProps {
  children: ReactNode;
  /** Pull strength as a fraction of the pointer offset from centre. */
  strength?: number;
  /** Extra pull applied to the inner label for a layered feel. */
  innerStrength?: number;
  className?: string;
}

/**
 * Magnetic hover: the wrapped element eases toward the pointer and springs back
 * on leave. Active only on fine pointers with motion allowed; otherwise it is a
 * plain wrapper. Elements marked `data-magnetic-inner` move a little further.
 */
export function Magnetic({ children, strength = 0.35, innerStrength = 0.18, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MEDIA.finePointer} and ${MEDIA.motion}`, () => {
        const el = ref.current;
        if (!el) return;
        const inner = el.querySelector<HTMLElement>('[data-magnetic-inner]');

        const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
        const ixTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'power3.out' }) : null;
        const iyTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'power3.out' }) : null;

        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          xTo(dx * strength);
          yTo(dy * strength);
          ixTo?.(dx * innerStrength);
          iyTo?.(dy * innerStrength);
        };
        const onLeave = () => {
          gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
          if (inner) gsap.to(inner, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
        };

        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerleave', onLeave);
        return () => {
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerleave', onLeave);
          gsap.set([el, inner].filter(Boolean), { clearProps: 'transform' });
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <span ref={ref} className={cn('inline-block will-change-transform', className)}>
      {children}
    </span>
  );
}
