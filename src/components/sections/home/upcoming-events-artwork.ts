/** Upcoming Events visual configuration from the 1440px home-page artboard. */

export const EVENTS_SECTION_HEIGHT = 578;
export const EVENTS_HIGHLIGHT = { width: 138.85, height: 132.17, points: '57.16,0 138.85,7.05 81.69,132.17 0,125.11' } as const;

/** Torn-paper backgrounds (transparent WebP, 2x of the design-artboard size). */
export const PAPERS = {
  green: { src: '/images/home/events/paper-green.webp', width: 705, height: 341 },
  yellow: { src: '/images/home/events/paper-yellow.webp', width: 705, height: 341 },
  greenEdge: { src: '/images/home/events/paper-green-edge.webp', width: 581, height: 341 },
  yellowEdge: { src: '/images/home/events/paper-yellow-edge.webp', width: 561, height: 341 },
} as const;
export type PaperKey = keyof typeof PAPERS;

export const PIN = { left: '81.285%', top: '-5.937%', width: '19.363%' } as const;
export const LABEL_TEXT = { titleTop: '33.38%', dateTop: '60.19%', titleSize: '10.753cqw', dateSize: '8.602cqw' } as const;

export interface LabelPlacement {
  left: string;
  top: string;
  width: string;
}

export interface PaperSlot {
  paper: PaperKey;
  label: LabelPlacement;
  desktop: {
    paper: PaperKey;
    label: LabelPlacement;
    x: number;
    y: number;
    width: number;
    anchor: 'left' | 'center' | 'right';
  };
  z: number;
}

const FULL_GREEN_LABEL: LabelPlacement = { left: '24.05%', top: '12.016%', width: '52.751%' };
const FULL_YELLOW_LABEL: LabelPlacement = { left: '22.916%', top: '12.603%', width: '52.751%' };

/**
 * Static outer-sheet positions. Only the cream label layers animate on hover.
 * Upper row: the two edge tickets; lower row: the two centre tickets (approved
 * composition, ~5% larger than the first PDF pass).
 */
export const PAPER_SLOTS: readonly PaperSlot[] = [
  { paper: 'green', label: FULL_GREEN_LABEL, desktop: { paper: 'greenEdge', label: { left: '22.352%', top: '11.43%', width: '63.962%' }, x: 0, y: 235.7, width: 306.2, anchor: 'left' }, z: 2 },
  { paper: 'yellow', label: FULL_YELLOW_LABEL, desktop: { paper: 'yellow', label: FULL_YELLOW_LABEL, x: 313.9, y: 380.5, width: 371.3, anchor: 'center' }, z: 3 },
  { paper: 'green', label: FULL_GREEN_LABEL, desktop: { paper: 'green', label: FULL_GREEN_LABEL, x: 755.4, y: 380.5, width: 371.3, anchor: 'center' }, z: 1 },
  { paper: 'yellow', label: FULL_YELLOW_LABEL, desktop: { paper: 'yellowEdge', label: { left: '15.242%', top: '12.016%', width: '66.239%' }, x: 1144.3, y: 239.2, width: 295.7, anchor: 'right' }, z: 4 },
];

/** Static torn-paper scraps at the page edges (artboard px, 2x WebP). */
export const FRAGMENTS = [
  { src: '/images/home/events/fragment-yellow-left.webp', w: 103, h: 125, x: 0, y: 84.2, width: 51.8, anchor: 'left' },
  { src: '/images/home/events/fragment-yellow-left.webp', w: 103, h: 125, x: 0, y: 452.2, width: 51.8, anchor: 'left' },
  { src: '/images/home/events/fragment-green-right.webp', w: 97, h: 125, x: 1391.2, y: 216.2, width: 48.8, anchor: 'right' },
  { src: '/images/home/events/fragment-yellow-right.webp', w: 103, h: 125, x: 1388.2, y: 51.2, width: 51.8, anchor: 'right' },
] as const;

export const EVENT_DOTS = [
  { cx: 1358.55, cy: 69.38, rx: 11.57, ry: 11.83, fill: '#127452' },
  { cx: 213.12, cy: 489.74, rx: 11.57, ry: 11.83, fill: '#fec902' },
  { cx: 1304, cy: 279.63, rx: 9.37, ry: 10.58, fill: '#fec902' },
  { cx: 164.74, cy: 55.09, rx: 9.37, ry: 10.58, fill: '#fec902' },
  { cx: 1392.09, cy: 567.95, rx: 6.14, ry: 7.21, fill: '#137a56' },
  { cx: 322.67, cy: 117.78, rx: 6.14, ry: 6.57, fill: '#137a56' },
  { cx: 659.68, cy: 160.55, rx: 6.14, ry: 6.57, fill: '#137a56' },
  { cx: 1053.55, cy: 444.43, rx: 5.9, ry: 5.85, fill: '#fec902' },
  { cx: 1061.91, cy: 90.29, rx: 4.46, ry: 4.78, fill: '#137a56' },
  { cx: 544.89, cy: 261.97, rx: 11.57, ry: 11.83, fill: '#fec902' },
] as const;

/** Desktop placement helper: an artboard box -> CSS left/right/top/width in `--dp` units. */
export function artboardBox(x: number, y: number, width: number, anchor: 'left' | 'center' | 'right') {
  const dp = (value: number) => `calc(var(--dp) * ${value})`;
  return {
    top: dp(y),
    width: dp(width),
    ...(anchor === 'left' ? { left: dp(x) } : anchor === 'right' ? { right: dp(1440 - x - width) } : { left: `calc(50% + var(--dp) * ${x - 720})` }),
  };
}
