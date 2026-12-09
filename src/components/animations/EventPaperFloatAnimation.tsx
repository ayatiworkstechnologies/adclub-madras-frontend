'use client';

import Image from 'next/image';
import { useRef, type CSSProperties } from 'react';
import { EventPaper } from '@/components/sections/home/EventPaper';
import { EVENT_DOTS, EVENTS_SECTION_HEIGHT, FRAGMENTS, PAPER_SLOTS, artboardBox } from '@/components/sections/home/upcoming-events-artwork';
import { cn } from '@/lib/utils/cn';
import type { EventItem, ImageAsset } from '@/types/homepage';
import { MEDIA, gsap, useGSAP } from './gsap';

const FRAGMENT_COMPACT = ['left-0 top-[3%]', 'left-0 top-[68%]', 'right-0 top-[44%]', 'right-0 top-[1%]'] as const;
/** Delay between labels lifting off when the pointer enters the section (s). */
const FLOAT_STAGGER = 0.12;

/**
 * Upcoming Events tickets.
 *
 * At rest the tickets match the static design. While a mouse/trackpad pointer
 * is anywhere inside the Upcoming Events section, the cream label on each
 * ticket lifts, sways and flutters (titles and dates ride along); the green
 * and yellow outer papers never move. Leaving the section eases every label
 * back flat. There is no scroll-driven paper motion, and nothing moves on
 * touch devices or with prefers-reduced-motion.
 */
export function EventPaperFloatAnimation({ events, label, pushpin, className }: { events: EventItem[]; label: ImageAsset; pushpin: ImageAsset; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const featured = events.slice(0, PAPER_SLOTS.length);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(`${MEDIA.motion} and ${MEDIA.finePointer}`, () => {
        const section = root.closest('section') ?? root;
        const slots = Array.from(root.querySelectorAll<HTMLElement>('[data-ep-slot]'));
        const floats = slots.map((slot, i) => labelFloat(slot, i));
        const timers: gsap.core.Tween[] = [];
        const clearTimers = () => timers.splice(0).forEach((t) => t.kill());

        const enter = () => {
          clearTimers();
          floats.forEach((f, i) => timers.push(gsap.delayedCall(i * FLOAT_STAGGER, f.start)));
        };
        const leave = () => {
          clearTimers();
          floats.forEach((f) => f.stop());
        };

        section.addEventListener('pointerenter', enter);
        section.addEventListener('pointerleave', leave);
        return () => {
          section.removeEventListener('pointerenter', enter);
          section.removeEventListener('pointerleave', leave);
          clearTimers();
          floats.forEach((f) => f.dispose());
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn('relative overflow-clip lg:pointer-events-none lg:absolute lg:inset-0', className)}>
      {FRAGMENTS.map((fragment, index) => (
        <div
          key={`${fragment.src}-${fragment.y}`}
          aria-hidden
          className={cn('pointer-events-none absolute w-[clamp(1.75rem,8vw,2.75rem)] lg:w-auto', FRAGMENT_COMPACT[index], 'lg:left-(--fl) lg:right-(--fr) lg:top-(--ft) lg:w-(--fw)')}
          style={fragmentVars(fragment.x, fragment.y, fragment.width, fragment.anchor)}
        >
          <Image src={fragment.src} alt="" width={fragment.w} height={fragment.h} sizes="52px" className="block h-auto w-full" />
        </div>
      ))}
      <ul aria-label="Featured upcoming events" className="relative grid grid-cols-1 items-start gap-y-5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 lg:static lg:block">
        {featured.map((event, index) => (
          <EventPaper key={event.id} event={event} slot={PAPER_SLOTS[index]} label={label} pushpin={pushpin} />
        ))}
      </ul>
      {/* Dots paint over the tickets, as in the design (some sit on the green and yellow papers). */}
      <svg
        aria-hidden
        focusable="false"
        viewBox={`0 0 1440 ${EVENTS_SECTION_HEIGHT}`}
        className="pointer-events-none absolute left-1/2 top-0 z-10 hidden h-[calc(var(--dp)*578)] w-[calc(var(--dp)*1440)] -translate-x-1/2 overflow-visible lg:block"
      >
        {EVENT_DOTS.map((dot) => (
          <ellipse key={`${dot.cx}-${dot.cy}`} cx={dot.cx} cy={dot.cy} rx={dot.rx} ry={dot.ry} fill={dot.fill} />
        ))}
      </svg>
    </div>
  );
}

/**
 * The cream label lifts off its ticket and drifts toward and away from the
 * viewer, like a sheet caught in air, until `stop` eases it back flat.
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
    active = false;
    motion?.kill();
    gsap.set([label, shadow], { clearProps: 'all' });
  };
  return { start, stop, dispose };
}

function fragmentVars(x: number, y: number, width: number, anchor: 'left' | 'center' | 'right') {
  const box = artboardBox(x, y, width, anchor);
  return { '--ft': box.top, '--fw': box.width, '--fl': 'left' in box ? box.left : 'auto', '--fr': 'right' in box ? box.right : 'auto' } as CSSProperties;
}
