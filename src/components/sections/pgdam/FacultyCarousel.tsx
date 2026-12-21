'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { MEDIA } from '@/components/animations/gsap';
import { cn } from '@/lib/utils/cn';

const INTERVAL = 4500;

/**
 * Faculty carousel on the torn ink band (approved design). The current mentor
 * sits in the middle at full size; the neighbours peek in at either side,
 * smaller and dimmed. It advances on its own every 4.5s and pauses while
 * hovered or focused, while off screen, when the tab is hidden, or under
 * reduced motion. Dots jump to any mentor; swipes work on touch screens.
 */
export function FacultyCarousel({ slides, label }: { slides: ReactNode[]; label: string }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    const mq = window.matchMedia(MEDIA.reduce);
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    if (root.current) io.observe(root.current);
    return () => {
      mq.removeEventListener('change', sync);
      io.disconnect();
    };
  }, []);

  const running = count > 1 && !hovering && visible && !reduced;
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, INTERVAL);
    return () => window.clearInterval(t);
  }, [running, count]);

  /** Shortest signed distance from the current slide, so the loop wraps both ways. */
  const offsetOf = (i: number) => {
    let d = i - index;
    if (d > count / 2) d -= count;
    if (d < -count / 2) d += count;
    return d;
  };

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative h-full"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={() => setHovering(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        if (start === null) return;
        const dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      {/* Slides are groups (the carousel pattern), which a list item may not be: plain boxes. */}
      <div className="relative h-[17rem] lg:h-[calc(var(--dp)*290)]">
        {slides.map((slide, i) => {
          const d = offsetOf(i);
          const near = Math.abs(d) <= 1;
          return (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={d !== 0 || undefined}
              inert={d !== 0 || undefined}
              className={cn(
                'absolute left-1/2 top-1/2 transition-[transform,opacity] duration-700 ease-(--ease-out-expo) motion-reduce:transition-none',
                !near && 'pointer-events-none opacity-0',
                near && d !== 0 && 'opacity-45',
              )}
              style={{
                transform: `translate(calc(-50% + ${d} * var(--slide-gap)), -50%) scale(${d === 0 ? 1 : 0.74})`,
                zIndex: 10 - Math.abs(d),
              }}
            >
              {slide}
            </div>
          );
        })}
      </div>

      <ul className="relative z-20 mt-2 flex flex-wrap items-center justify-center gap-2.5 pb-1 lg:mt-[calc(var(--dp)*10)]" aria-label="Choose a mentor">
        {slides.map((_, i) => (
          <li key={i}>
            <button
              type="button"
              aria-label={`Show mentor ${i + 1}`}
              aria-current={i === index || undefined}
              onClick={() => go(i)}
              className={cn('block size-2.5 rounded-full transition-colors', i === index ? 'bg-[#168961]' : 'bg-ivory/80 hover:bg-yellow')}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
