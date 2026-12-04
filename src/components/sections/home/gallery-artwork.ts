/**
 * Gallery Moments visual configuration from the approved 1440px artboard.
 * Section-relative artboard px.
 * Editable content (photos, copy, links) lives in `GallerySection`; this file
 * only holds the decorative artwork and says where the n-th photograph sits,
 * which torn frame it wears and how it enters.
 */

export const GALLERY_SECTION_HEIGHT = 1050;

/** Box of the yellow camera-shaped panel behind the headline and the top of the collage. */
export const GALLERY_BLOB = { x: 323, y: 72, width: 801, height: 596 } as const;
/**
 * Panel outline in its own box (artboard px minus x 323 / y 72): a rounded
 * body with a stepped "camera top" hump.
 */
export const GALLERY_BLOB_PATH =
  'M0 181Q0 106 75 106L110 106C140 106 135 59 185 59L285 59C315 59 305 2 355 2L475 2C525 2 515 59 545 59L616 59C666 59 661 106 691 106L726 106Q801 106 801 181L801 551Q801 596 756 596L45 596Q0 596 0 551Z';

/** The panel's stepped hump alone, capping the compact card below 1024px. */
export const GALLERY_HUMP = {
  viewBox: '110 0 581 107',
  d: 'M110 107L110 106C140 106 135 59 185 59L285 59C315 59 305 2 355 2L475 2C525 2 515 59 545 59L616 59C666 59 661 106 691 106L691 107Z',
} as const;

/** Camera mascot standing on the panel's hump (image box, artboard px). */
export const GALLERY_MASCOT = { x: 680, y: 85, width: 115 } as const;

/** Yellow block behind "GALLERY" (shared parallelogram, 96px word units); ivory here so it reads on the yellow panel. */
export const GALLERY_HIGHLIGHT = { width: 138.85, height: 132.17, points: '57.16,0 138.85,7.05 81.69,132.17 0,125.11' } as const;

/** Sage green of the starbursts and corner marks. */
export const GALLERY_SAGE = '#b9d0ae';
export const GALLERY_MARK = '#7fb38f';

/**
 * Starburst path in a -1..1 box: one tapered ray per entry, the entry being
 * its length (0..1). Rays widen towards the tip like cut paper.
 */
function starburst(rays: readonly number[], spin = 0, width = 0.42) {
  const n = rays.length;
  const step = (Math.PI * 2) / n;
  const pt = (r: number, a: number) => `${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`;
  return rays
    .map((len, i) => {
      const a = spin + i * step;
      const half = (step * width) / 2;
      return `M${pt(0.06, a - half * 0.6)}L${pt(len, a - half)}L${pt(len, a + half)}L${pt(0.06, a + half * 0.6)}Z`;
    })
    .join('');
}

/** Sage starbursts scattered around the panel: centre (cx, cy) and radius on the artboard. */
export const GALLERY_STARS = [
  { cx: 109, cy: 471, r: 172, depth: 3, d: starburst([1, 0.74, 0.95, 0.68, 0.9, 0.8, 1, 0.72, 0.88], 0.2, 0.62) },
  { cx: 1245, cy: 278, r: 185, depth: 5, d: starburst([0.95, 0.76, 1, 0.7, 0.92, 0.82, 1, 0.74, 0.88], -0.15, 0.62) },
  { cx: 256, cy: 91, r: 34, depth: 6, d: starburst([1, 0.85, 1, 0.8, 1, 0.9, 1, 0.85, 0.95, 0.82], 0, 0.6) },
  { cx: 1396, cy: 610, r: 56, depth: 4, d: starburst([1, 0.8, 0.95, 0.85, 1, 0.78, 0.92, 0.86, 1, 0.84], 0.1, 0.6) },
  { cx: 282, cy: 862, r: 72, depth: 4, d: starburst([1, 0.82, 0.96, 0.88, 1, 0.8, 0.94, 0.86, 1, 0.9], 0.25, 0.6) },
  { cx: 1152, cy: 912, r: 115, depth: 3, d: starburst([0.95, 0.8, 1, 0.76, 0.92, 0.84, 1, 0.78, 0.96, 0.86], -0.05, 0.6) },
] as const;

/** Thin corner marks framing the composition: corner point and arm direction. */
export const GALLERY_CORNERS = [
  { x: 97, y: 91, dx: 1, dy: 1 },
  { x: 1354, y: 799, dx: -1, dy: -1 },
] as const;
export const GALLERY_CORNER_ARM = 106;

/**
 * Torn ink frames (transparent WebP at 2x of their artboard size).
 * `phone`: print width in its masonry column below 768px, so tall portraits
 * don't tower over the landscape prints.
 */
export const FRAMES = {
  hero: { src: '/images/home/gallery/frame-hero-ink.webp', width: 436, height: 469, phone: '100%' },
  wide: { src: '/images/home/gallery/frame-wide-ink.webp', width: 427, height: 304, phone: '100%' },
  portrait: { src: '/images/home/gallery/frame-portrait-ink.webp', width: 173, height: 298, phone: '70%' },
  landscapeA: { src: '/images/home/gallery/frame-landscapeA-ink.webp', width: 229, height: 161, phone: '100%' },
  landscapeB: { src: '/images/home/gallery/frame-landscapeB-ink.webp', width: 229, height: 161, phone: '100%' },
  landscapeC: { src: '/images/home/gallery/frame-landscapeC-ink.webp', width: 245, height: 201, phone: '100%' },
  strip: { src: '/images/home/gallery/frame-strip-ink.webp', width: 261, height: 148, phone: '100%' },
  small: { src: '/images/home/gallery/frame-small-ink.webp', width: 133, height: 145, phone: '80%' },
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

/** Collage slots in content order: the first CMS photo gets the large centre print. */
export const GALLERY_SLOTS: readonly GallerySlot[] = [
  { frame: 'hero', box: [664, 511, 882.47, 745.77], window: [678.6, 524.8, 866.4, 733.4], z: 6, tilt: -1.2, reveal: 'up' },
  { frame: 'wide', box: [887, 509, 1100.85, 661.46], window: [901.5, 519.6, 1085.0, 651.7], z: 4, tilt: 1.4, reveal: 'right' },
  { frame: 'wide', box: [442, 595, 655.85, 747.46], window: [456.5, 605.6, 640.0, 737.7], z: 5, tilt: -1, reveal: 'left' },
  { frame: 'portrait', box: [348, 596, 434.5, 745.13], window: [354.5, 604.3, 427.3, 737.7], z: 3, tilt: 1.8, reveal: 'down' },
  { frame: 'strip', box: [352, 513, 526, 588], window: [363.6, 518.8, 513.2, 582.6], z: 2, tilt: -1.6, reveal: 'up' },
  { frame: 'landscapeA', box: [540, 511, 652, 588], window: [547.8, 516.7, 643.5, 582.7], z: 2, tilt: 1.2, reveal: 'left' },
  { frame: 'landscapeB', box: [889, 662, 1003, 743], window: [897.0, 668.0, 994.3, 737.5], z: 3, tilt: -1.4, reveal: 'right' },
  { frame: 'portrait', box: [664, 756, 748, 901], window: [670.4, 764.1, 741.0, 893.8], z: 4, tilt: 1.6, reveal: 'up' },
  { frame: 'landscapeC', box: [759, 756, 874, 850], window: [767.6, 763.0, 864.7, 843.5], z: 3, tilt: -1.2, reveal: 'right' },
  { frame: 'strip', box: [523, 757, 649, 826], window: [531.4, 762.3, 639.7, 821.1], z: 3, tilt: 1, reveal: 'up' },
  { frame: 'small', box: [446, 757, 509, 826], window: [451.0, 761.7, 503.7, 821.6], z: 2, tilt: -1.8, reveal: 'left' },
];

/** "View All" button body, top-left (artboard px): centred under the collage. */
export const GALLERY_CTA = { x: 636, y: 940 } as const;

const pct = (part: number, whole: number) => `${((part / whole) * 100).toFixed(3)}%`;

/** Photo window as percentages of its frame (layout independent). */
export function windowInset(slot: GallerySlot) {
  const [x0, y0, x1, y1] = slot.box;
  const [wx0, wy0, wx1, wy1] = slot.window;
  const w = x1 - x0;
  const h = y1 - y0;
  return { left: pct(wx0 - x0, w), top: pct(wy0 - y0, h), width: pct(wx1 - wx0, w), height: pct(wy1 - wy0, h) };
}

/** Bounds of the whole collage on the artboard (tablet scales this box to its width). */
export const GALLERY_COLLAGE = { x0: 348, y0: 509, x1: 1100.85, y1: 901 } as const;

/** Tablet frame box: percentages of the collage box. */
export function slotBoxCompact(slot: GallerySlot) {
  const [x0, y0, x1] = slot.box;
  const W = GALLERY_COLLAGE.x1 - GALLERY_COLLAGE.x0;
  const H = GALLERY_COLLAGE.y1 - GALLERY_COLLAGE.y0;
  return { left: pct(x0 - GALLERY_COLLAGE.x0, W), top: pct(y0 - GALLERY_COLLAGE.y0, H), width: pct(x1 - x0, W) };
}

/** Desktop frame box in `--dp` units, anchored to the centred 1440 artboard. */
export function slotBox(slot: GallerySlot) {
  const [x0, y0, x1, y1] = slot.box;
  const dp = (value: number) => `calc(var(--dp) * ${value.toFixed(2)})`;
  return { left: `calc(50% + var(--dp) * ${(x0 - 720).toFixed(2)})`, top: dp(y0), width: dp(x1 - x0), aspect: `${x1 - x0} / ${y1 - y0}` };
}
