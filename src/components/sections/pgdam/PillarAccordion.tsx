'use client';

import { useId, useState } from 'react';
import Image from 'next/image';
import { isDraftFile } from '@/lib/cms/media';
import { cn } from '@/lib/utils/cn';
import type { Pillar } from '@/types/pgda';

const CARD = '#1b1b1b';

/**
 * "What makes the 29th batch different" pillars. One panel is open (ink,
 * 475px at 1440); the rest are narrow yellow tabs with vertical titles. Tap a
 * tab and it widens into the open panel while the previous one folds back.
 * Below 1024px it is a vertical accordion. Each tab is a real button with
 * `aria-expanded`, so it works from the keyboard and with screen readers.
 */
export function PillarAccordion({ pillars }: { pillars: Pillar[] }) {
  const [open, setOpen] = useState(0);
  const uid = useId();

  return (
    <ol data-pg-reveal="stagger" data-anim-hide className="mx-auto mt-10 flex max-w-[calc(var(--dp)*1040)] flex-col gap-3 px-5 lg:mt-[calc(var(--dp)*64)] lg:h-[calc(var(--dp)*298)] lg:flex-row lg:justify-center lg:gap-[calc(var(--dp)*16)] lg:px-0">
      {pillars.map((p, i) => {
        const active = i === open;
        const num = String(i + 1).padStart(2, '0');
        const panelId = `${uid}-panel-${i}`;
        return (
          <li
            key={i}
            className={cn(
              'relative overflow-hidden transition-[width,background-color] duration-500 ease-(--ease-out-expo) lg:shrink-0',
              active ? 'lg:w-[calc(var(--dp)*475)]' : 'bg-yellow lg:w-[calc(var(--dp)*97)]',
            )}
            style={active ? { background: CARD } : undefined}
          >
            <h3 className="m-0">
              <button
                type="button"
                aria-expanded={active}
                aria-controls={panelId}
                onClick={() => setOpen(i)}
                className={cn(
                  'group flex w-full items-center gap-3 px-4 py-3 text-left font-display font-bold not-italic uppercase leading-tight outline-none focus-visible:outline-[3px] focus-visible:outline-offset-[-3px] focus-visible:outline-green',
                  active
                    ? 'cursor-default justify-center pt-7 text-yellow lg:pt-[calc(var(--dp)*34)]'
                    : 'cursor-pointer text-ink hover:bg-[#ffd400] lg:absolute lg:inset-0 lg:block lg:p-0',
                )}
              >
                <span className={cn('text-lg italic leading-none', active ? 'text-[1.35em] lg:text-[max(20px,calc(var(--dp)*24))]' : 'lg:absolute lg:right-[calc(var(--dp)*10)] lg:top-[calc(var(--dp)*10)] lg:text-[max(14px,calc(var(--dp)*17))]')}>{num}</span>
                <span
                  className={cn(
                    'text-base tracking-[0.01em] lg:text-[max(14px,calc(var(--dp)*17))]',
                    active ? 'italic' : 'lg:absolute lg:left-[calc(var(--dp)*30)] lg:top-[calc(var(--dp)*38)] lg:[writing-mode:vertical-rl]',
                  )}
                >
                  {p.title}
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-label={p.title}
              hidden={!active}
              className="px-8 pb-8 text-center motion-safe:animate-[pillar-in_.45s_.12s_both_ease-out] lg:px-[calc(var(--dp)*40)] lg:pb-[calc(var(--dp)*30)]"
            >
              <p className="mx-auto mt-3 max-w-[22rem] font-display text-[0.95rem] font-medium leading-snug text-ivory lg:mt-[calc(var(--dp)*20)] lg:w-[calc(var(--dp)*380)] lg:max-w-none lg:text-[max(13px,calc(var(--dp)*15))]">{p.text}</p>
              {p.image && <Image src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} unoptimized={isDraftFile(p.image.src)} className="mx-auto mt-4 w-[9rem] lg:w-[calc(var(--dp)*146)]" />}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
