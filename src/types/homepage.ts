/**
 * Homepage content contracts.
 *
 * These types are the boundary between content (local data today, the FastAPI
 * CMS later) and the UI. Components only ever receive these shapes as props,
 * so swapping the data source never touches markup or animation code.
 */

export interface LinkItem {
  label: string;
  href: string;
}

export interface CtaLink extends LinkItem {
  /** Accessible name when the visible label is not descriptive enough. */
  ariaLabel?: string;
}

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/* ------------------------------------------------------------------ */
/* Header & navigation                                                 */
/* ------------------------------------------------------------------ */

export interface NavGroup {
  title: string;
  links: LinkItem[];
}

export interface ContactDetails {
  address: string;
  phones: string[];
  email: string;
}

export interface HeaderContent {
  logo: { title: string; href: string };
  contactCta: CtaLink;
  menuLabel: { open: string; close: string };
  /** Large links in the full-screen menu. */
  primaryLinks: LinkItem[];
  /** Smaller grouped links in the menu side column. */
  secondaryGroups: NavGroup[];
  contact: ContactDetails & { title: string };
  memberCta: CtaLink;
  /** Handwritten line shown in the menu. */
  menuTagline: string;
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

/**
 * A run of text inside a heading line.
 * `outline-tab` renders the word outlined with the yellow tilted tab
 * (the "YEARS" treatment from the design).
 */
export interface HeadingSegment {
  text: string;
  emphasis?: 'outline-tab';
}

export interface HeadingLine {
  segments: HeadingSegment[];
  /** Visual size step from the design: `lg` = 76px, `md` = 64px at 1440. */
  size?: 'lg' | 'md';
}

export interface HeroArtwork {
  /** Main architectural collage (Ripon Building, palms, eye mark, clapper). */
  collage: ImageAsset;
  /** Decorative brush stroke under the description. */
  brushStroke: ImageAsset;
}

export interface HeroContent {
  /** Plain-text heading used for metadata and as a fallback. */
  headingText: string;
  headingLines: HeadingLine[];
  /** Words visually highlighted with the outline/tab treatment. */
  highlightedWords: string[];
  description: string;
  artwork: HeroArtwork;
  /** Optional CTA. The approved design has none in the hero; kept for CMS use. */
  cta?: CtaLink;
}

/* ------------------------------------------------------------------ */
/* Heartbeat of Creativity                                             */
/* ------------------------------------------------------------------ */

/** One torn-paper card in the shuffling deck (e.g. "Career Growth / Future Opportunities"). */
export interface HighlightCard {
  title: string;
  subtitle: string;
  icon: ImageAsset;
}

export interface HeartbeatArtwork {
  /** Torn green paper strip on the left edge. */
  greenShape: ImageAsset;
  /** Organic yellow shape on the right edge. */
  yellowShape: ImageAsset;
  /** Outlined starburst beside the headline. */
  starburst: ImageAsset;
  /** Walking eye mascot leaning on the decorative "SINCE 1956." */
  mascot: ImageAsset;
  /** Torn black paper used for every highlight card. */
  cardTexture: ImageAsset;
}

export interface HeartbeatContent {
  /** Plain-text heading for accessibility/metadata. */
  headingText: string;
  /** Base line size is 64px at 1440; `outline-tab` words render 1.5x. */
  headingLines: HeadingLine[];
  highlightedWords: string[];
  /** Left column introduction under the headline. */
  description: string;
  /** Right column handwritten editorial copy. */
  editorialText: string;
  cta: CtaLink;
  /** Bottom-to-top order; the last card is on top of the deck. */
  highlightCards: HighlightCard[];
  /** Large outlined decorative line; `filledRatio` (0-1) is how much of it is inked in. */
  decorativeText: { text: string; filledRatio: number };
  artwork: HeartbeatArtwork;
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export interface HomepageContent {
  hero: HeroContent;
  heartbeat: HeartbeatContent;
}
