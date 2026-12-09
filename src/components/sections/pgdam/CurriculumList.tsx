'use client';

import { useId, useState } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface CurriculumModule {
  title: string;
  text: string;
  topics: string[];
}

/**
 * The 12 PGDA modules in two columns. Each row is a button: tap the "+" (or
 * anywhere on the row) to open the module's topics underneath; the "+" turns
 * into a "×". Several modules can be open at once. The panel height animates
 * with CSS grid rows, so no measuring is needed; reduced motion opens
 * instantly.
 */
export function CurriculumList({ modules }: { modules: CurriculumModule[] }) {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const uid = useId();
  const half = Math.ceil(modules.length / 2);
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className="about-frame mt-10 grid items-start gap-x-[calc(var(--dp)*232)] md:grid-cols-2 lg:mt-0">
      {[modules.slice(0, half), modules.slice(half)].map((col, k) => (
        <ol key={k} start={k * half + 1} data-pg-reveal="stagger" data-anim-hide>
          {col.map((m, j) => {
            const i = k * half + j;
            const isOpen = open.has(i);
            const panelId = `${uid}-topics-${i}`;
            return (
              <li key={m.title} className="border-b border-ink/15">
                <h3 className="m-0 font-display not-italic normal-case tracking-normal">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(i)}
                    className="group flex w-full items-center gap-4 py-3.5 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green lg:min-h-[calc(var(--dp)*76)] lg:gap-[calc(var(--dp)*16)] lg:py-[calc(var(--dp)*12)]"
                  >
                    <span className={cn('grid size-10 shrink-0 place-items-center font-display text-base font-bold transition-colors duration-300 lg:size-[calc(var(--dp)*40)] lg:text-[max(13px,calc(var(--dp)*15))]', isOpen ? 'bg-yellow text-ink' : 'bg-ink text-yellow')}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[1.125rem] font-bold leading-tight text-[#2d6a4f] lg:text-[max(15px,calc(var(--dp)*18))]">{m.title}</span>
                      <span className="block font-display text-[0.9375rem] font-medium leading-snug text-[#444] lg:text-[max(13px,calc(var(--dp)*15))]">{m.text}</span>
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        'grid size-8 shrink-0 place-items-center rounded-full transition-[transform,background-color] duration-300 ease-(--ease-out-expo) group-hover:bg-yellow',
                        isOpen && 'rotate-45 bg-yellow',
                      )}
                    >
                      <Plus size={18} strokeWidth={1.8} />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-label={`${m.title} topics`}
                  className={cn('grid transition-[grid-template-rows] duration-500 ease-(--ease-out-expo) motion-reduce:transition-none', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
                >
                  <div className="overflow-hidden" inert={!isOpen || undefined}>
                    <div className="mb-4 ml-14 border-l-2 border-yellow pl-4 lg:ml-[calc(var(--dp)*56)] lg:pl-[calc(var(--dp)*16)]">
                      <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-ink/60 lg:text-[max(11px,calc(var(--dp)*12))]">Topics</p>
                      <ul className="mt-2 space-y-1.5">
                        {m.topics.map((t) => (
                          <li key={t} className="flex gap-2.5 font-display text-[0.9375rem] font-medium leading-snug text-ink lg:text-[max(13px,calc(var(--dp)*15))]">
                            <span aria-hidden className="mt-[0.45em] size-1.5 shrink-0 bg-[#168961]" />
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ))}
    </div>
  );
}
