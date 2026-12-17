import Image from 'next/image';
import { isDraftFile } from '@/lib/cms/media';
import type { HighlightCard, ImageAsset } from '@/types/homepage';

/**
 * Stack of torn black paper cards ("Bold Ideas", "Visionary Minds",
 * "Career Growth"). Slot geometry is taken from the design: each card's
 * top-left corner, tilt and scale, expressed in % of the card so the deck
 * scales with its container. The last card is on top.
 *
 * This component renders the resting deck; useHeartbeatAnimation stacks the
 * cards onto it one by one as the section scrolls (`[data-hb-card-inner]`).
 */

export interface DeckSlot {
  xPercent: number;
  yPercent: number;
  rotation: number;
  scale: number;
}

/** Bottom -> top, measured from home-page.pdf (card box 304.3 x 213 at 1440). */
const DESIGN_SLOTS: DeckSlot[] = [
  { xPercent: 0, yPercent: 34.04, rotation: -14.47, scale: 0.953 },
  { xPercent: 0.95, yPercent: 49.53, rotation: -19.31, scale: 0.992 },
  { xPercent: 1.97, yPercent: 64.69, rotation: -23.59, scale: 1 },
];

/** Slot for position `i` of `n` cards, interpolated across the design slots. */
export function deckSlot(i: number, n: number): DeckSlot {
  if (n <= 1) return DESIGN_SLOTS[DESIGN_SLOTS.length - 1];
  const t = (i / (n - 1)) * (DESIGN_SLOTS.length - 1);
  const a = Math.floor(t);
  const b = Math.min(a + 1, DESIGN_SLOTS.length - 1);
  const k = t - a;
  const lerp = (key: keyof DeckSlot) => DESIGN_SLOTS[a][key] + (DESIGN_SLOTS[b][key] - DESIGN_SLOTS[a][key]) * k;
  return { xPercent: lerp('xPercent'), yPercent: lerp('yPercent'), rotation: lerp('rotation'), scale: lerp('scale') };
}

const slotTransform = (s: DeckSlot) => `translate(${s.xPercent}%, ${s.yPercent}%) rotate(${s.rotation}deg) scale(${s.scale})`;

export function HighlightDeck({ cards, texture }: { cards: HighlightCard[]; texture: ImageAsset }) {
  return (
    // Deck box = 370 x 333 at 1440; the card box is 82.24% of its width (304.3 / 370).
    <ul aria-label="What the club stands for" className="relative aspect-[370/333] w-full">
      {cards.map((card, i) => (
        <li
          key={card.title}
          data-hb-card
          className="@container absolute left-0 top-0 aspect-[304.3/213] w-[82.24%] origin-top-left"
          style={{ transform: slotTransform(deckSlot(i, cards.length)), zIndex: i + 1 }}
        >
          <div data-hb-card-inner data-anim-hide className="relative size-full drop-shadow-[0_6px_6px_rgba(23,23,23,0.25)]">
            <Image
              src={texture.src}
              alt=""
              width={texture.width}
              height={texture.height}
              sizes="(min-width: 1024px) 300px, 70vw"
              className="absolute left-[3.9%] top-[5.14%] h-[91.7%] w-[92.7%] select-none"
            />
            <Image
              src={card.icon.src}
              unoptimized={isDraftFile(card.icon.src)}
              alt={card.icon.alt}
              width={card.icon.width}
              height={card.icon.height}
              sizes="120px"
              className="absolute left-[52.4%] top-[25.6%] h-[15.9cqw] w-auto -translate-x-1/2 -translate-y-1/2 select-none"
            />
            <p className="absolute left-[52.4%] top-[51.8%] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-poster text-[8.7cqw] font-normal leading-none text-ivory">
              {card.title}
            </p>
            <p className="absolute left-[52.4%] top-[72.8%] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[6.97cqw] font-normal leading-none tracking-[0.08em] text-ivory">
              {card.subtitle}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
