'use client';

import { useEffect, useRef, useState } from 'react';
import { TornRect } from './pgda-ui';

export interface FacultyMember {
  id: string;
  name: string;
  role: string;
  module: string;
  photo: string;
}

function initials(name: string) {
  return name
    .replace(/^(Dr\.|Mr\.|Ms\.)\s*/i, '')
    .split(/[\s.]+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/**
 * Approved faculty card: torn cream label (name, role, green module tag) with
 * the round portrait on a gold ring and a torn yellow flag behind it. Photos
 * live in /public/images/pgda/faculty; a missing file shows the initials.
 */
export function FacultyCard({ person }: { person: FacultyMember }) {
  const [missing, setMissing] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  // A missing file can fail before hydration attaches onError: check once mounted.
  useEffect(() => {
    const el = img.current;
    if (el && el.complete && el.naturalWidth === 0) setMissing(true);
  }, []);

  // Desktop sizes are the design's px at 1440 (--dp): label 390 × 160, portrait 200 overlapping the label's right end.
  return (
    <div className="relative flex items-center pr-[5rem] sm:pr-[6.5rem] lg:pr-[calc(var(--dp)*127)]">
      {/* Torn cream label with a thin torn yellow edge */}
      <div className="relative isolate w-[14rem] py-6 pl-5 pr-12 sm:w-[17.5rem] sm:py-7 sm:pl-7 lg:min-h-[calc(var(--dp)*160)] lg:w-[calc(var(--dp)*390)] lg:pb-[calc(var(--dp)*26)] lg:pl-[calc(var(--dp)*34)] lg:pr-[calc(var(--dp)*90)] lg:pt-[calc(var(--dp)*36)]">
        <div aria-hidden className="absolute -inset-[3px] -z-10">
          <TornRect fill="#e2b80a" edge="sm" />
        </div>
        <TornRect fill="#d9d4c5" edge="sm" />
        <h3 className="font-display text-[1.1rem] font-extrabold italic uppercase leading-none tracking-[0.01em] text-ink sm:text-[1.35rem] lg:text-[calc(var(--dp)*24)]">{person.name}</h3>
        <p className="mt-3 font-display text-[0.9rem] font-medium text-[#333] lg:mt-[calc(var(--dp)*14)] lg:text-[max(13px,calc(var(--dp)*15))]">{person.role}.</p>
        <p className="mt-4 inline-block bg-[#168961] px-2.5 py-1.5 font-display text-sm font-bold capitalize tracking-[0.03em] text-ivory lg:mt-[calc(var(--dp)*16)] lg:px-[calc(var(--dp)*10)] lg:py-[calc(var(--dp)*5)] lg:text-[max(12px,calc(var(--dp)*15))]">-{person.module}</p>
      </div>

      {/* Portrait in a black ring (no yellow behind it) */}
      <div className="absolute right-0 top-1/2 z-10 size-[7.5rem] -translate-y-1/2 sm:size-[9.5rem] lg:size-[calc(var(--dp)*200)]">
        <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible">
          <circle cx="50" cy="50" r="49" fill="#121212" />
        </svg>
        <div className="absolute inset-[8%] grid place-items-center overflow-hidden rounded-full bg-[#2a2a2a]">
          {missing ? (
            <span aria-hidden className="font-poster text-3xl text-yellow lg:text-[calc(var(--dp)*52)]">{initials(person.name)}</span>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- photos are dropped into /public later; a plain img lets a missing file fall back to initials.
            <img ref={img} src={person.photo} alt={person.name} loading="lazy" onError={() => setMissing(true)} className="size-full object-cover" />
          )}
        </div>
      </div>
    </div>
  );
}
