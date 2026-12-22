import type { CSSProperties, ReactNode } from 'react';
import { OutlineHighlightWord, type HighlightShape } from '@/components/brand/OutlineHighlightWord';
import { CREATIVE_HIGHLIGHT } from '@/components/sections/about/legacy-artwork';
import { cn } from '@/lib/utils/cn';
import type { Headline } from '@/data/pgdam';

/** Design px at 1440 (the page wrapper sets `--dp`). */
export const dp = (v: number) => `calc(var(--dp) * ${v})`;
/** Design px, never below `min` px. */
export const fs = (v: number, min: number) => `max(${min}px, ${dp(v)})`;

/** Yellow block behind the last letters of every hollow word (96px word). */
const SHAPE: HighlightShape = { ...CREATIVE_HIGHLIGHT, right: -0.14, top: -0.32 };

/**
 * PGDA headline: Fjalla One caps (60px at 1440) with hollow Barlow italic
 * words (96px) on the tilted yellow block — the same pairing as the home and
 * About pages. Lines break exactly as the design; long lines wrap on phones.
 */
export function PgdaHeading({
  as: Tag = 'h2',
  id,
  text,
  lines,
  className,
}: {
  as?: 'h1' | 'h2';
  id?: string;
  /** Plain-text headline for assistive tech. */
  text: string;
  lines: Headline;
  className?: string;
}) {
  return (
    <Tag
      id={id}
      aria-label={text}
      data-pg-reveal="heading"
      className={cn(
        'isolate font-poster text-[clamp(2.15rem,9.6vw,3.6rem)] font-normal not-italic uppercase leading-[1.22] tracking-[-0.005em] text-ink lg:text-[calc(var(--dp)*60)] lg:leading-[1.38]',
        className,
      )}
    >
      {lines.map((line, i) => (
        <span key={i} aria-hidden className="block">
          <span data-pg-line data-anim-hide className="block">
          {line.map((seg, j) => (
            <span key={j}>
              {j > 0 && ' '}
              {seg.outline ? (
                <OutlineHighlightWord
                  text={seg.text}
                  shape={SHAPE}
                  scale={1.6}
                  className="ml-[0.08em] font-display font-extrabold leading-[0.8] [&_[data-outline-word]]:tracking-[0.005em] max-lg:[&_[data-outline-word]]:[-webkit-text-stroke-width:1.6px]"
                />
              ) : (
                seg.text
              )}
            </span>
          ))}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/** Body copy: Barlow Condensed 500, 20px at 1440. */
export const BODY = 'font-display font-medium leading-[1.25] text-ink text-[1.0625rem] lg:text-[max(16px,calc(var(--dp)*20))] lg:leading-[1.2]';

/**
 * Shared SVG filters for the torn/brushed paper edges (fractal-noise
 * displacement, as in the design). Render once per page.
 */
export function TornDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        <filter id="pgda-torn-sm" x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={3} seed={7} />
          <feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="pgda-torn-md" x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={4} seed={3} />
          <feDisplacementMap in="SourceGraphic" scale="12" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="pgda-torn-lg" x="-5%" y="-10%" width="110%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={4} seed={11} />
          <feDisplacementMap in="SourceGraphic" scale="22" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/** A filled shape with torn edges, drawn in design px (`viewBox`); keep the box at the viewBox's aspect so the edge grain stays even. */
export function TornShape({
  d,
  viewBox,
  fill,
  edge = 'md',
  className,
  style,
  reveal,
}: {
  /** Scroll-in effect for <PgdaMotion />: "wipe" (from the left) or "wipe-left" (from the right). */
  reveal?: 'wipe' | 'wipe-left';
  d: string;
  viewBox: string;
  fill: string;
  edge?: 'sm' | 'md' | 'lg';
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg aria-hidden data-pg-reveal={reveal} data-anim-hide={reveal ? true : undefined} viewBox={viewBox} preserveAspectRatio="none" className={cn('pointer-events-none overflow-visible', className)} style={style}>
      <path d={d} fill={fill} filter={`url(#pgda-torn-${edge})`} />
    </svg>
  );
}

/** Torn-edged rectangle filling its parent (labels, bars, the form panel). */
export function TornRect({ fill, edge = 'sm', className }: { fill: string; edge?: 'sm' | 'md' | 'lg'; className?: string }) {
  // Drawn in CSS pixels (no viewBox) so the torn edge keeps the same grain at any size.
  return (
    <svg aria-hidden className={cn('pointer-events-none absolute inset-0 -z-10 size-full overflow-visible', className)}>
      <rect x="0" y="0" width="100%" height="100%" fill={fill} filter={`url(#pgda-torn-${edge})`} />
    </svg>
  );
}

/** Spiky starburst (deterministic), centred in a 100 × 100 box. */
export function starburstPath(points = 14, outer = 50, inner = 28) {
  const jitter = [1, 0.86, 0.97, 0.8, 1, 0.9, 0.78, 0.95, 0.88, 1, 0.83, 0.93, 0.9, 0.85];
  const d: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2;
    const r = i % 2 === 0 ? outer * jitter[(i / 2) % jitter.length] : inner;
    d.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${d.join('L')}Z`;
}

/** Solid button with the heavy ink edge on the left and bottom (the design's offset frame). */
export function OffsetButton({
  children,
  tone = 'yellow',
  className,
  ...rest
}: { children: ReactNode; tone?: 'yellow' | 'ink' | 'clear'; className?: string } & ({ href: string } | { type: 'button' | 'submit'; disabled?: boolean })) {
  const cls = cn(
    'inline-flex h-11 items-center justify-center gap-6 border-2 px-7 font-display text-[1.0625rem] font-bold leading-none tracking-[0.03em] transition-[transform,translate,box-shadow] duration-200 active:translate-x-[-1px] active:translate-y-[2px]',
    // Stays yellow on hover and presses toward its ink edge; an ink fill would merge with that edge.
    tone === 'yellow' && 'border-ink bg-yellow text-ink shadow-[-4px_4px_0_var(--ink)] hover:translate-x-[-2px] hover:translate-y-[2px] hover:shadow-[-2px_2px_0_var(--ink)] focus-visible:translate-x-[-2px] focus-visible:translate-y-[2px] focus-visible:shadow-[-2px_2px_0_var(--ink)]',
    tone === 'ink' && 'border-yellow bg-[#2b2a29] text-ivory shadow-[-4px_4px_0_var(--yellow)] hover:bg-green',
    tone === 'clear' && 'border-ink bg-transparent text-ink shadow-[-3px_3px_0_var(--ink)] hover:bg-yellow',
    className,
  );
  if ('href' in rest) return <a href={rest.href} className={cls}>{children}</a>;
  return <button type={rest.type} disabled={rest.disabled} className={cls}>{children}</button>;
}
