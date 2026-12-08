import type { CSSProperties } from 'react';
import type { President } from '@/types/about';

/**
 * One film-strip frame (artboard 292.16 × 365). Every measurement is in
 * design pixels scaled by `--fp`, which the filmstrip sets.
 * Layers, back to front: green edge bands + sprocket teeth (the paper shows
 * through the gaps), the dark gutter on the left, then the tan photo card.
 */
const fp = (value: number) => `calc(var(--fp) * ${value})`;

const FILM_GREEN = 'linear-gradient(var(--film-dir, 90deg), #168961 0%, #26b281 29.33%, #13704f 62.98%, #11a471 94.23%)';
/** Figma's 8% white grain on the film (fractal noise, thresholded). */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='320'%3E%3Cfilter id='n' x='0' y='0'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.0376' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='luminanceToAlpha'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='discrete' tableValues='1 0'/%3E%3C/feComponentTransfer%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const FILM = `${GRAIN}, ${FILM_GREEN}`;
const SPROCKETS = [30.96, 94.08, 157.21, 220.34];
const CARD = '#e8d3b5';

const box = (left: number, top: number, width: number, height: number): CSSProperties => ({
  left: fp(left),
  top: fp(top),
  width: fp(width),
  height: fp(height),
});

export function PresidentCard({ president, duplicate = false }: { president: President; duplicate?: boolean }) {
  return (
    <article
      aria-hidden={duplicate || undefined}
      className="group/president relative shrink-0 text-ink"
      style={{ width: fp(292.16), height: fp(365) }}
    >
      {/* Film edges */}
      <span aria-hidden className="absolute" style={{ ...box(0, 0, 296.41, 15.38), backgroundImage: FILM }} />
      <span aria-hidden className="absolute" style={{ ...box(0, 349.62, 296.41, 15.38), backgroundImage: FILM }} />
      {SPROCKETS.map((x) => (
        <span key={x} aria-hidden>
          <span className="absolute [--film-dir:180deg]" style={{ ...box(x, 15.38, 33.18, 42.89), backgroundImage: FILM }} />
          <span className="absolute [--film-dir:0deg]" style={{ ...box(x, 306.73, 33.18, 42.89), backgroundImage: FILM }} />
        </span>
      ))}
      <span aria-hidden className="absolute rounded-[1px] bg-[#13704f]" style={box(0, 8.8, 10.74, 354.6)} />

      {/* Photo card */}
      <div className="absolute shadow-[inset_0_0_0_2px_rgba(0,0,0,0.4)]" style={{ ...box(9.71, 58.27, 282.45, 248.46), backgroundColor: CARD }} />
      <div className="absolute overflow-hidden" style={{ ...box(30.75, 78.5, 240.37, 154.58), backgroundColor: '#d9c4a4' }}>
        {president.imageUrl ? (
          // Portraits come from the archive/CMS, so a native img keeps arbitrary CMS URLs possible.
          <img
            src={president.imageUrl}
            alt={duplicate ? '' : president.imageAlt}
            loading="lazy"
            draggable={false}
            className="size-full object-cover object-top grayscale-[.85] sepia-[.18] transition-transform duration-500 ease-out group-hover/president:scale-[1.04]"
          />
        ) : (
          <span aria-hidden className="flex size-full items-center justify-center pb-[8%] font-poster text-[#a48d6c]" style={{ fontSize: fp(56) }}>
            {president.name.split(/\s+/).map((part) => part.replace(/[^A-Za-z]/g, '')[0]).filter(Boolean).slice(0, 2).join('')}
          </span>
        )}
        <span aria-hidden className="absolute inset-0" style={{ backgroundImage: `linear-gradient(180deg, transparent 45.19%, ${CARD} 100%)` }} />
      </div>

      {/* Caption */}
      <div className="absolute text-center" style={{ left: fp(9.71), width: fp(282.45), top: fp(230.5) }}>
        <h3
          className="truncate px-[calc(var(--fp)*12)] font-poster font-normal not-italic normal-case leading-none tracking-[-0.037em] text-ink"
          style={{ fontSize: `max(${fp(19.5)}, 13px)` }}
        >
          {president.name}
        </h3>
        <p
          className="truncate px-[calc(var(--fp)*12)] font-display font-normal uppercase leading-none text-[#333]"
          style={{ fontSize: `max(${fp(16)}, 10px)`, marginTop: fp(8) }}
        >
          {president.organisation}
        </p>
        <p className="font-display font-bold leading-none text-[#333]" style={{ fontSize: `max(${fp(16)}, 10px)`, marginTop: fp(7.5) }}>
          {president.tenureStart}-{president.tenureEnd}
        </p>
      </div>
    </article>
  );
}
