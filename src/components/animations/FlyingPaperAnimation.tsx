'use client';

import Image from 'next/image';
import { useRef, type CSSProperties } from 'react';
import { EventPaper } from '@/components/sections/home/EventPaper';
import { EVENT_DOTS, EVENTS_SECTION_HEIGHT, FRAGMENTS, PAPER_SLOTS, artboardBox } from '@/components/sections/home/upcoming-events-artwork';
import { cn } from '@/lib/utils/cn';
import type { EventItem, ImageAsset } from '@/types/homepage';
import { MEDIA, ScrollTrigger, gsap, useGSAP } from './gsap';

const FRAGMENT_COMPACT = ['left-0 top-[3%]', 'left-0 top-[68%]', 'right-0 top-[44%]', 'right-0 top-[1%]'] as const;
const FLIGHT = [{ x: -30, y: 300, rotation: -10, duration: 2.6, delay: 0 }, { x: 40, y: 250, rotation: 11, duration: 3, delay: 0.35 }, { x: 300, y: 310, rotation: 9, duration: 2.8, delay: 0.15 }, { x: -20, y: 230, rotation: -8, duration: 3.2, delay: 0.6 }] as const;
/**
 * Landed motion is time-limited, so no pause control is needed (WCAG 2.2.2:
 * anything moving on its own must stop within 5s). Each label starts floating
 * FLOAT_STAGGER after the previous one, and everything settles flat
 * MOTION_FOR seconds after its ticket lands.
 */
const FLOAT_STAGGER = 0.5;
const MOTION_FOR = 4.2;
const IDLE = [{ x: 3, y: -6, rotation: 1.2 }, { x: -3, y: -5, rotation: -1 }, { x: 2, y: -7, rotation: 1.6 }, { x: 4, y: -5, rotation: -1.4 }] as const;

/** Updraft flight, then a short landed drift + label float that settles by itself. */
export function FlyingPaperAnimation({ events, label, pushpin, className }: { events: EventItem[]; label: ImageAsset; pushpin: ImageAsset; className?: string }) {
  const ref = useRef<HTMLDivElement>(null); const featured = events.slice(0, PAPER_SLOTS.length);
  useGSAP(() => {
    const root = ref.current; if (!root) return; const q = gsap.utils.selector(root); const mm = gsap.matchMedia(); const slots = q('[data-ep-slot]') as HTMLElement[];
    const settleAll = (on: boolean) => slots.forEach((slot) => { if (on) slot.dataset.settled = 'true'; else delete slot.dataset.settled; });
    mm.add({ motion: MEDIA.motion, desktop: MEDIA.desktop }, (ctx) => {
      const { motion, desktop } = ctx.conditions as Record<string, boolean>; if (!motion) { settleAll(true); root.classList.add('is-anim-ready'); return; }
      const papers = slots.map((slot, index) => ({ slot, index, flight: slot.querySelector('[data-ep-flight]') as HTMLElement, flutter: slot.querySelector('[data-ep-flutter]') as HTMLElement, idle: slot.querySelector('[data-ep-idle]') as HTMLElement, shadow: slot.querySelector('[data-ep-shadow]') as HTMLElement, flapL: slot.querySelector('[data-ep-flap="left"]') as HTMLElement, flapR: slot.querySelector('[data-ep-flap="right"]') as HTMLElement }));
      papers.forEach((paper) => { const cfg = FLIGHT[paper.index]; gsap.set(paper.flight, { x: cfg.x, y: cfg.y, rotation: cfg.rotation }); gsap.set(paper.flutter, { rotationX: paper.index % 2 ? -15 : 15, rotationY: paper.index % 2 ? 10 : -10, scale: 0.92, autoAlpha: 0 }); gsap.set([paper.flapL, paper.flapR], { rotationY: paper.index % 2 ? -12 : 12, transformPerspective: 800 }); gsap.set(paper.shadow, { x: 16, y: 34, autoAlpha: 0 }); });
      settleAll(false); root.classList.add('is-anim-ready');
      const floats = papers.map((paper) => labelFloat(paper.slot, paper.index));
      const timers: gsap.core.Tween[] = [];
      const drifts: gsap.core.Tween[] = [];
      // After landing: a gentle drift and the label float, then both settle for good.
      const land = (paper: (typeof papers)[number]) => {
        const cfg = IDLE[paper.index];
        drifts.push(
          gsap.to(paper.idle, { y: cfg.y, duration: 1.4, ease: 'sine.inOut', repeat: 1, yoyo: true }),
          gsap.to(paper.idle, { x: cfg.x, rotation: cfg.rotation, duration: 1.6, ease: 'sine.inOut', repeat: 1, yoyo: true }),
        );
        timers.push(gsap.delayedCall(paper.index * FLOAT_STAGGER, floats[paper.index].start));
        timers.push(gsap.delayedCall(MOTION_FOR, floats[paper.index].stop));
      };
      const timeline = gsap.timeline({ paused: true }); papers.forEach((paper) => { const cfg = FLIGHT[paper.index]; timeline.to(paper.flight, { x: 0, y: 0, rotation: 0, duration: cfg.duration, ease: 'power1.inOut' }, cfg.delay).to(paper.flutter, { rotationX: 0, rotationY: 0, scale: 1, autoAlpha: 1, duration: cfg.duration, ease: 'power2.out' }, cfg.delay).to([paper.flapL, paper.flapR], { rotationY: 0, duration: cfg.duration, ease: 'sine.inOut' }, cfg.delay).to(paper.shadow, { x: 0, y: 0, autoAlpha: 0, duration: cfg.duration, ease: 'power2.in' }, cfg.delay).call(() => { paper.slot.dataset.settled = 'true'; land(paper); }, undefined, cfg.delay + cfg.duration); });
      ScrollTrigger.create({ trigger: desktop ? root.closest('section') ?? root : root, start: desktop ? 'top 85%' : 'top 30%', once: true, onEnter: () => timeline.play() });
      return () => { timers.forEach((t) => t.kill()); drifts.forEach((t) => t.kill()); floats.forEach((f) => f.dispose()); };
    });
    return () => { mm.revert(); settleAll(false); };
  }, { scope: ref });
  return <div ref={ref} data-anim-scope className={cn('relative overflow-clip lg:pointer-events-none lg:absolute lg:inset-0', className)}>
    {FRAGMENTS.map((fragment, index) => <div key={`${fragment.src}-${fragment.y}`} aria-hidden className={cn('pointer-events-none absolute w-[clamp(1.75rem,8vw,2.75rem)] lg:w-auto', FRAGMENT_COMPACT[index], 'lg:left-(--fl) lg:right-(--fr) lg:top-(--ft) lg:w-(--fw)')} style={fragmentVars(fragment.x, fragment.y, fragment.width, fragment.anchor)}><Image src={fragment.src} alt="" width={fragment.w} height={fragment.h} sizes="52px" className="block h-auto w-full" /></div>)}
    <svg aria-hidden focusable="false" viewBox={`0 0 1440 ${EVENTS_SECTION_HEIGHT}`} className="pointer-events-none absolute left-1/2 top-0 hidden h-[calc(var(--dp)*578)] w-[calc(var(--dp)*1440)] -translate-x-1/2 overflow-visible lg:block">{EVENT_DOTS.map((dot) => <ellipse key={`${dot.cx}-${dot.cy}`} cx={dot.cx} cy={dot.cy} rx={dot.rx} ry={dot.ry} fill={dot.fill} />)}</svg>
    <ul aria-label="Featured upcoming events" className="relative grid grid-cols-1 items-start gap-y-5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 lg:static lg:block">{featured.map((event, index) => <EventPaper key={event.id} event={event} slot={PAPER_SLOTS[index]} label={label} pushpin={pushpin} />)}</ul>
  </div>;
}
/**
 * Once a ticket has landed, its cream label lifts off the paper and drifts
 * toward and away from the viewer, like a sheet caught in air, until `stop`
 * eases it back flat onto its ticket.
 */
function labelFloat(slot: HTMLElement, index: number) {
  const label = slot.querySelector<HTMLElement>('[data-ep-label]');
  const shadow = slot.querySelector<HTMLElement>('[data-ep-label-shadow]');
  const none = { start: () => {}, stop: () => {}, dispose: () => {} };
  if (!label || !shadow) return none;
  gsap.set(label, { transformPerspective: 650, transformOrigin: '50% 45%', force3D: true });
  // Each beat: z = depth toward the viewer, y = lift, rotationX/Y = the sheet tipping as it drifts.
  // Alternate papers tip the other way.
  const m = index % 2 ? -1 : 1;
  const beats = [
    { z: 70, y: -10, rotationX: 9, rotationY: -8 * m, rotation: -1.5 * m, duration: 0.9 },
    { z: 22, y: -4, rotationX: -6, rotationY: 6 * m, rotation: 1 * m, duration: 1.1 },
    { z: 85, y: -12, rotationX: 6, rotationY: 7 * m, rotation: 1.8 * m, duration: 1.15 },
    { z: 30, y: -5, rotationX: -7, rotationY: -5 * m, rotation: -0.8 * m, duration: 1.05 },
  ];
  const lift = (z: number) => ({ autoAlpha: 0.18 + z / 400, x: z / 9, y: 4 + z / 5, scale: 1 + z / 900 });
  let motion: gsap.core.Timeline | null = null;
  let active = false;
  const start = () => {
    if (active) return;
    active = true;
    motion?.kill();
    // Rise to the loop's resting beat, then cycle the beats. Fresh vars objects
    // each time: GSAP mutates the vars it is given.
    const rest = beats[beats.length - 1];
    motion = gsap
      .timeline({ defaults: { ease: 'sine.inOut' } })
      .to(label, { ...rest, duration: 0.8, ease: 'power2.out' })
      .to(shadow, { ...lift(rest.z), duration: 0.8, ease: 'power2.out' }, '<');
    const loop = gsap.timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } });
    beats.forEach((b) => loop.to(label, { ...b }).to(shadow, { ...lift(b.z), duration: b.duration }, '<'));
    motion.add(loop);
  };
  const stop = () => {
    if (!active) return;
    active = false;
    motion?.kill();
    motion = gsap
      .timeline()
      .to(label, { z: 0, y: 0, rotationX: 0, rotationY: 0, rotation: 0, duration: 0.8, ease: 'back.out(1.4)' })
      .to(shadow, { autoAlpha: 0, x: 0, y: 0, scale: 1, duration: 0.5, ease: 'power2.out' }, '<');
  };
  const dispose = () => {
    motion?.kill();
    gsap.set([label, shadow], { clearProps: 'all' });
  };
  return { start, stop, dispose };
}

function fragmentVars(x: number, y: number, width: number, anchor: 'left' | 'center' | 'right') { const box = artboardBox(x, y, width, anchor); return { '--ft': box.top, '--fw': box.width, '--fl': 'left' in box ? box.left : 'auto', '--fr': 'right' in box ? box.right : 'auto' } as CSSProperties; }
