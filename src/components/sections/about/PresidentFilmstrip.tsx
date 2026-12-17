'use client';

import { Pause, Play, ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '@/components/animations/gsap';
import type { President } from '@/types/about';
import { PresidentCard } from './PresidentCard';

/** Frames that fill the widest screens. A shorter archive repeats until it is this long, so the loop has no gap. */
const MIN_FRAMES = 14;
const SPEED = 32; // pixels per second: deliberately derived from rendered content width.

export function PresidentFilmstrip({ presidents }: { presidents: President[] }) {
  const copies = Math.max(1, Math.ceil(MIN_FRAMES / Math.max(1, presidents.length)));
  // The second half repeats the first, which lets the strip start over unnoticed.
  const strip = Array.from({ length: copies * 2 }, () => presidents).flat();
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const isVisible = useRef(false);
  const dragStart = useRef<number | null>(null);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setRunning = (running: boolean) => {
    if (!tween.current) return;
    tween.current.paused(!running);
  };

  useGSAP(() => {
    const el = rail.current;
    const viewport = root.current;
    if (!el || !viewport || presidents.length === 0) return;
    const build = () => {
      tween.current?.kill();
      gsap.set(el, { x: 0 });
      const distance = el.scrollWidth / 2;
      if (!distance) return;
      tween.current = gsap.to(el, {
        x: -distance,
        duration: distance / SPEED,
        ease: 'none',
        repeat: -1,
        modifiers: { x: (value) => `${Number.parseFloat(value) % distance}px` },
        onUpdate: () => {
          const x = Math.abs(Number.parseFloat(gsap.getProperty(el, 'x') as string));
          const ratio = (x % distance) / distance;
          if (progressBar.current) {
            gsap.set(progressBar.current, { scaleX: Math.max(.05, ratio) });
            progressBar.current.parentElement?.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
          }
        },
      });
      setRunning(isVisible.current && !pausedRef.current && !document.hidden);
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(el);
    const io = new IntersectionObserver(([entry]) => { isVisible.current = entry.isIntersecting; setRunning(entry.isIntersecting && !pausedRef.current && !document.hidden); }, { threshold: 0.1 });
    io.observe(viewport);
    const onVisibility = () => setRunning(!document.hidden && isVisible.current && !pausedRef.current);
    document.addEventListener('visibilitychange', onVisibility);
    return () => { ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVisibility); tween.current?.kill(); };
  }, { scope: root, dependencies: [presidents.length] });

  useEffect(() => () => { if (resumeTimer.current) clearTimeout(resumeTimer.current); }, []);

  const nudge = (direction: 1 | -1) => {
    const el = rail.current;
    const current = tween.current;
    if (!el || !current) return;
    pausedRef.current = true;
    setPaused(true);
    current.pause();
    const stepSeconds = (el.scrollWidth / strip.length) / SPEED;
    const playhead = { value: current.time() };
    gsap.to(playhead, { value: playhead.value + direction * stepSeconds, duration: 0.6, ease: 'power2.out', onUpdate: () => current.time(playhead.value), onComplete: () => {
      resumeTimer.current = setTimeout(() => { pausedRef.current = false; setPaused(false); current.play(); }, 1800);
    } });
  };

  const toggle = () => { setPaused((value) => { const next = !value; pausedRef.current = next; setRunning(!next && isVisible.current && !document.hidden); return next; }); };

  return (
    <div
      ref={root}
      className="overflow-hidden [--fp:max(var(--dp),0.62px)]"
      onMouseEnter={() => !paused && setRunning(false)}
      onMouseLeave={() => !paused && setRunning(isVisible.current)}
      onFocusCapture={() => setRunning(false)}
      onBlurCapture={() => !paused && setRunning(isVisible.current)}
      onPointerDown={(event) => { dragStart.current = event.clientX; }}
      onPointerUp={(event) => { const start = dragStart.current; dragStart.current = null; if (start !== null && Math.abs(event.clientX - start) > 32) nudge(event.clientX < start ? 1 : -1); }}
    >
      {/* Frames butt together (292.16 design px each) so the film reads as one continuous strip. */}
      <div ref={rail} className="flex w-max select-none will-change-transform">
        {strip.map((president, index) => <PresidentCard key={`${president.id}-${index}`} president={president} duplicate={index >= presidents.length} />)}
      </div>
      {/* Controls: 44px buttons, 249 × 4 track, centred (artboard 494–946). */}
      <div className="about-frame mt-5 flex items-center sm:mt-8 justify-center gap-8 sm:gap-[57px] lg:mt-[calc(var(--dp)*69.6)]">
        <button type="button" onClick={() => nudge(-1)} aria-label="Show previous president" className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-ivory transition-colors hover:bg-green sm:size-11"><ArrowLeft size={27} strokeWidth={2} absoluteStrokeWidth /></button>
        <div aria-label="Filmstrip position" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={5} className="h-1 w-[clamp(8rem,32vw,249px)] overflow-hidden bg-black/40"><div ref={progressBar} className="h-full origin-left bg-[#137855]" style={{ transform: 'scaleX(.05)' }} /></div>
        <button type="button" onClick={() => nudge(1)} aria-label="Show next president" className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-ivory transition-colors hover:bg-green sm:size-11"><ArrowRight size={27} strokeWidth={2} absoluteStrokeWidth /></button>
        <button type="button" onClick={toggle} aria-label={paused ? 'Play automatic filmstrip' : 'Pause automatic filmstrip'} aria-pressed={paused} className="sr-only">{paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}</button>
      </div>
    </div>
  );
}
