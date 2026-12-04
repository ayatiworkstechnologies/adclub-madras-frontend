/**
 * Gallery Moments visual configuration from the 1440px home-page artboard.
 * Section-relative artboard px (the section starts at y = 5067 in the design).
 * Editable content (photos, copy, links) lives in `GallerySection`; this file
 * only says where the n-th photograph sits, which torn frame it wears and how
 * it enters.
 */

export const GALLERY_SECTION_HEIGHT = 1041;

/** Green oval backdrop: the design layer enlarged 3.6% so it spans the page edge to edge. */
export const GALLERY_BACKDROP = { x: -26.3, y: -1.8, width: 1492.4, height: 986.7 } as const;
/** Flat fill of the oval, used for the compact panel. */
export const GALLERY_GREEN = '#126b4b';

/** Yellow block behind "GALLERY" (shared parallelogram, 96px word units). */
export const GALLERY_HIGHLIGHT = { width: 138.85, height: 132.17, points: '57.16,0 138.85,7.05 81.69,132.17 0,125.11' } as const;

export const GALLERY_ART = {
  mascot: { x: 143.6, y: 226, width: 161.7 },
  squiggleLeft: { x: 7, y: 443.9, width: 481.9 },
  squiggleRight: { x: 999.8, y: 183.8, width: 290.2 },
} as const;

/**
 * Torn cream frames (transparent WebP at 2x of their artboard size).
 * `compact`: print width within its grid cell below 1024px, so tall portraits
 * don't tower over the landscape prints beside them.
 */
export const FRAMES = {
  hero: { src: '/images/home/gallery/frame-hero.webp', width: 436, height: 469, compact: '100%' },
  wide: { src: '/images/home/gallery/frame-wide.webp', width: 427, height: 304, compact: '100%' },
  portrait: { src: '/images/home/gallery/frame-portrait.webp', width: 173, height: 298, compact: '66%' },
  landscapeA: { src: '/images/home/gallery/frame-landscapeA.webp', width: 229, height: 161, compact: '92%' },
  landscapeB: { src: '/images/home/gallery/frame-landscapeB.webp', width: 229, height: 161, compact: '92%' },
  landscapeC: { src: '/images/home/gallery/frame-landscapeC.webp', width: 245, height: 201, compact: '88%' },
  strip: { src: '/images/home/gallery/frame-strip.webp', width: 261, height: 148, compact: '94%' },
  small: { src: '/images/home/gallery/frame-small.webp', width: 133, height: 145, compact: '62%' },
} as const;
export type FrameKey = keyof typeof FRAMES;

type Box = readonly [x0: number, y0: number, x1: number, y1: number];

export interface GallerySlot {
  frame: FrameKey;
  /** Frame box on the artboard. */
  box: Box;
  /** Photo window inside the frame (artboard coordinates). */
  window: Box;
  /** Paint order on desktop (higher = in front). */
  z: number;
  /** Small tilt for the compact scrapbook layout (the desktop design is square-on). */
  tilt: number;
  /** Side the entrance mask opens from. */
  reveal: 'up' | 'left' | 'right' | 'down';
}

/** Moves a PDF frame (and its photo window) so its top-left lands on (x, y). */
function at(box: Box, window: Box, x: number, y: number) {
  const dx = x - box[0];
  const dy = y - box[1];
  const move = (b: Box): Box => [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy];
  return { box: move(box), window: move(window) };
}

/** Collage slots in content order: the first CMS photo gets the large centre print. */
export const GALLERY_SLOTS: readonly GallerySlot[] = [
  { frame: 'hero', ...at([654.69, 455.55, 873.16, 690.32], [669.3, 469.3, 857.1, 678.0], 657, 502.3), z: 6, tilt: -1.2, reveal: 'up' },
  { frame: 'wide', ...at([879.55, 454.8, 1093.4, 607.26], [894.0, 465.4, 1077.6, 597.5], 894.7, 502.3), z: 4, tilt: 1.4, reveal: 'right' },
  { frame: 'wide', ...at([438.86, 541.28, 652.71, 693.74], [453.3, 551.9, 636.9, 684.0], 430.8, 594.3), z: 5, tilt: -1, reveal: 'left' },
  { frame: 'portrait', ...at([441.25, 396, 527.76, 545.13], [447.8, 404.3, 520.6, 537.7], 430.8, 438.6), z: 3, tilt: 1.8, reveal: 'down' },
  { frame: 'landscapeA', ...at([535.02, 457.3, 649.75, 538.13], [543.0, 463.3, 641.0, 532.6], 529, 502.3), z: 2, tilt: -1.6, reveal: 'up' },
  { frame: 'portrait', ...at([348, 543.68, 434.5, 692.81], [354.6, 552.0, 427.4, 685.4], 332.8, 594.3), z: 2, tilt: 1.2, reveal: 'left' },
  { frame: 'landscapeB', ...at([881.75, 606.66, 996.48, 687.49], [889.8, 612.6, 987.7, 682.0], 894.7, 659.4), z: 3, tilt: -1.4, reveal: 'right' },
  { frame: 'portrait', ...at([657.09, 698.6, 743.59, 847.73], [663.7, 706.9, 736.5, 840.3], 658.5, 756.7), z: 4, tilt: 1.6, reveal: 'up' },
  { frame: 'landscapeC', ...at([749.24, 697.5, 871.75, 798.2], [758.4, 705.0, 861.8, 791.2], 755, 756.7), z: 3, tilt: -1.2, reveal: 'right' },
  { frame: 'strip', ...at([518.61, 698.4, 649.41, 772.49], [527.3, 704.1, 639.8, 767.2], 511.3, 756.7), z: 3, tilt: 1, reveal: 'up' },
  { frame: 'small', ...at([441.75, 699.1, 508.42, 771.79], [447.0, 704.1, 502.8, 767.2], 430.8, 756.7), z: 2, tilt: -1.8, reveal: 'left' },
];

/** "View All" button body, top-left (artboard px). */
export const GALLERY_CTA = { x: 1058, y: 758.3 } as const;

const pct = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

/** Photo window as percentages of its frame (layout independent). */
export function windowInset(slot: GallerySlot) {
  const [x0, y0, x1, y1] = slot.box;
  const [wx0, wy0, wx1, wy1] = slot.window;
  const w = x1 - x0;
  const h = y1 - y0;
  return { left: pct(wx0 - x0, w), top: pct(wy0 - y0, h), width: pct(wx1 - wx0, w), height: pct(wy1 - wy0, h) };
}

/** Desktop frame box in `--dp` units, anchored to the centred 1440 artboard. */
export function slotBox(slot: GallerySlot) {
  const [x0, y0, x1, y1] = slot.box;
  const dp = (value: number) => `calc(var(--dp) * ${value.toFixed(2)})`;
  return { left: `calc(50% + var(--dp) * ${(x0 - 720).toFixed(2)})`, top: dp(y0), width: dp(x1 - x0), aspect: `${x1 - x0} / ${y1 - y0}` };
}
