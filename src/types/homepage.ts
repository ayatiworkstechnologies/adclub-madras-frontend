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

/** The header and its menu, from the site settings. Optional parts are absent while unpublished. */
export interface HeaderContent {
  /** `image` is an uploaded logo; without it the drawn logo is shown. */
  logo: { title: string; href: string; image?: ImageAsset };
  contactCta?: CtaLink;
  /** Before the contact button; in the menu on phones. */
  memberCta?: CtaLink;
  menuLabel: { open: string; close: string };
  /** Large links in the full-screen menu. */
  primaryLinks: LinkItem[];
  /** Smaller grouped links in the menu side column. */
  secondaryGroups: NavGroup[];
  contact?: ContactDetails & { title: string };
  /** Handwritten line shown in the menu. */
  menuTagline?: string;
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

/**
 * A run of text inside a heading line.
 * `outline-tab` renders the word outlined with the yellow tilted tab
 * (the "YEARS" treatment from the design).
 * `outline-highlight` renders the word as a hollow outline with a yellow
 * block behind it (the "DNA." / "CREATIVITY" treatment).
 */
export type HeadingEmphasis = 'outline-tab' | 'outline-highlight';

export interface HeadingSegment {
  text: string;
  emphasis?: HeadingEmphasis;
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
  /** Eye mascot standing and leaning on the decorative "SINCE 1956." (its resting pose). */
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
/* Advertising DNA + MADDYS Recognition (one continuous story)          */
/* ------------------------------------------------------------------ */

export interface AdvertisingDnaContent {
  /** Plain-text heading for accessibility/metadata. */
  headingText: string;
  /** e.g. "ADVERTISING" + "DNA." (outline-highlight). Outline words render 1.5x. */
  headingLines: HeadingLine[];
  highlightedWords: string[];
  /** Body copy, one entry per paragraph. */
  paragraphs: string[];
  /** Large framed archival photograph. */
  primaryImage: ImageAsset;
  /** Smaller torn-edge photograph under the main one. */
  secondaryImage: ImageAsset;
  /** Handwritten caption beside the smaller photograph. */
  handwrittenCaption: string;
  /** Megaphone mascot, lower right. */
  mascotImage: ImageAsset;
  decorativeAssets: {
    /** Torn yellow paper behind the photographs (top-left edge). */
    yellowShape: ImageAsset;
  };
}

export interface MaddysContent {
  headingText: string;
  /** "WHERE CREATIVITY / EARNS / RECOGNITION." with CREATIVITY as outline-highlight. */
  headingLines: HeadingLine[];
  highlightedWords: string[];
  paragraphs: string[];
  cta: CtaLink;
  /** Golden MADDYS award pencil (transparent, already in its diagonal final orientation). */
  pencilImage: ImageAsset;
  /** Peeking eye mascot holding the pencil (transparent). */
  mascotImage: ImageAsset;
  /** Curved outlined lettering under the pencil (decorative; the original vector lettering is used for "MADDYS"). */
  curvedText: string;
}

export interface AdvertisingStoryContent {
  /** Shared background for both sections. */
  decorativeAssets: {
    /** Green torn-paper band that flows from Advertising DNA into MADDYS. */
    greenBand: ImageAsset;
  };
  advertisingDna: AdvertisingDnaContent;
  maddys: MaddysContent;
}

/* ------------------------------------------------------------------ */
/* Advertising Education (PGDAM)                                       */
/* ------------------------------------------------------------------ */

/** Image file without its own alt text (alt is supplied separately). */
export type ImageSource = Omit<ImageAsset, 'alt'>;

export interface EducationSection {
  /** Anchor id of the section (also prefixes the heading id). */
  sectionId: string;
  /** Plain-text heading for accessibility/metadata. */
  headingText: string;
  /** "ADVERTISING EDUCATION / FOR TOMORROW'S / TRAILBLAZERS."; the highlighted word uses `outline-highlight`. */
  headingLines: HeadingLine[];
  /** Hollow word with the yellow block behind it (e.g. "EDUCATION"). */
  highlightedWord: string;
  /** Handwritten line on the green strip. */
  supportingStatement: string;
  /**
   * Programme description, one entry per paragraph. A `\n` marks a designed
   * line break, honoured on desktop only (copy reflows on smaller screens).
   */
  paragraphs: string[];
  /** Graduate mascot (transparent, single layer). */
  mascotImage: ImageAsset;
  /** Archival programme photograph shown in the vintage frame. */
  programmeImage: ImageSource;
  /** Alt text for `programmeImage`. */
  imageAlt: string;
  decorativeAssets: {
    /** Rough-edged green paper strip behind the statement and mascot. */
    greenStrip: ImageAsset;
    /** Cream torn border of the photo frame (vector). */
    photoFrame: ImageAsset;
    /** Brush stroke under the handwritten statement. */
    brushStroke: ImageAsset;
    /**
     * Original hand-lettered artwork of the statement. Used only while
     * `supportingStatement` equals `text`; edited copy falls back to the
     * handwriting font so the line stays editable.
     */
    statementLettering?: ImageAsset & { text: string };
  };
  ctaLabel: string;
  ctaUrl: string;
}

/* ------------------------------------------------------------------ */
/* Grow with the Advertising Industry                                  */
/* ------------------------------------------------------------------ */

/** One printed photograph in the programme collage. */
export interface ProgrammePhoto {
  id: string;
  /** Handwritten-style label under the photo (e.g. "PGDAM"). */
  title: string;
  imageUrl: string;
  imageAlt: string;
  /** Only when the programme page is confirmed; the photo then becomes a link. */
  linkUrl?: string;
}

export interface IndustryGrowthSection {
  sectionId: string;
  /** Plain-text heading for accessibility/metadata. */
  headingText: string;
  /** "GROW WITH / THE ADVERTISING / INDUSTRY." with the highlighted word as `outline-highlight`. */
  headingLines: HeadingLine[];
  highlightedWord: string;
  /** Community description (reflows naturally). */
  description: string;
  ctaLabel: string;
  ctaUrl: string;
  /** Handwritten line beside the collage. */
  decorativeCaption: string;
  decorativeAssets: {
    /** Diagonal rough-edged green paper strip. */
    greenStrip: ImageAsset;
    /** Lounging eye mascot above the collage. */
    mascot: ImageAsset;
    /** White dotted path linking the photographs. */
    dottedPath: ImageAsset;
    /**
     * Original hand-lettered caption. Used only while `decorativeCaption`
     * equals `text`; edited copy falls back to live text.
     */
    captionLettering?: ImageAsset & { text: string };
  };
  /** Rendered in collage order (top-left, right, bottom); the layout has three slots. */
  programmes: ProgrammePhoto[];
}

/* ------------------------------------------------------------------ */
/* Membership / Inspire, Educate, Engage                               */
/* ------------------------------------------------------------------ */

/** CMS-editable image. `width`/`height` are the intrinsic size (reserves layout space). */
export interface EditableImage {
  imageUrl: string;
  alt: string;
  width: number;
  height: number;
}

/** Original hand-made lettering, used only while the editable copy still equals `text`. */
export type LetteringAsset = ImageAsset & { text: string };

export interface MembershipSection {
  sectionId: string;
  /** Plain-text heading for accessibility/metadata. */
  headingText: string;
  /** "DON'T JUST DISRUPT, / DO IT WITH / DISTINCTION." with the highlighted word as `outline-highlight`. */
  headingLines: HeadingLine[];
  highlightedWord: string;
  /** Hollow lettering on the paper artwork ("INSPIRE. EDUCATE. ENGAGE."). */
  artworkHeading: string;
  /** Handwritten line on the green speech-bubble paper. */
  supportingStatement: string;
  /** Membership description, one entry per paragraph (reflows naturally). */
  paragraphs: string[];
  /** Sticker mascot sitting on the yellow disc (transparent). */
  mascotImage: EditableImage;
  /** Photograph shown inside the green blob frame beside the heading. */
  decorativeIllustration: EditableImage;
  decorativeAssets: {
    /** Yellow paper disc behind the mascot (transparent). */
    yellowShape: ImageAsset;
    /** Green blob frame with its light inner ring (vector). */
    photoFrame: ImageAsset;
    /** Blob-shaped mask for the photograph window (vector). */
    photoMask: ImageAsset;
    artworkHeadingLettering?: LetteringAsset;
    statementLettering?: LetteringAsset;
  };
  /** Yellow button. */
  primaryCta: CtaLink;
  /** Dark button. */
  secondaryCta: CtaLink;
}

/* ------------------------------------------------------------------ */
/* Upcoming Events                                                     */
/* ------------------------------------------------------------------ */

export interface EventItem {
  /** Stable id (React key). */
  id: string;
  title: string;
  slug: string;
  /** ISO date, `YYYY-MM-DD`. */
  startDate: string;
  /** ISO date, only for multi-day events. */
  endDate?: string;
  category: string;
  location?: string;
  /** Event details page; the paper then becomes a link. */
  href?: string;
  /** The event's full title, for screen readers, when `title` is the short one on the ticket. */
  fullTitle?: string;
}

export interface UpcomingEventsSection {
  sectionId: string;
  /** Plain-text heading ("Upcoming Events."). */
  heading: string;
  /** "UPCOMING EVENTS." with the highlighted word as `outline-highlight`. */
  headingLines: HeadingLine[];
  highlightedWord: string;
  description: string;
  /** Published events on now or still to come, soonest first; else the latest past ones. The composition shows at most four. */
  events: EventItem[];
  /** Shown when no event is published. */
  emptyMessage: string;
  /** Used instead of the heading above when the tickets show past events ("Recent Events."). */
  recentHeading?: Pick<UpcomingEventsSection, 'heading' | 'headingLines' | 'highlightedWord'>;
  ctaLabel: string;
  ctaUrl: string;
  decorativeAssets: {
    /** Crowned mascot hanging from the "U" of UPCOMING. */
    mascot: ImageAsset;
    /** Cream torn label every event is printed on. */
    label: ImageAsset;
    pushpin: ImageAsset;
  };
}

/* ------------------------------------------------------------------ */
/* Gallery moments                                                     */
/* ------------------------------------------------------------------ */

/** One CMS gallery photograph. Placement, frame, and motion live in `gallery-artwork.ts`. */
export interface GalleryImage {
  id: string;
  imageUrl: string;
  alt: string;
  title: string;
  albumId?: string;
  /** Album or photo page; omitted -> the photo is not a link. */
  href?: string;
  /**
   * Set when `imageUrl` is a finished print that already includes its torn
   * frame (the design's gallery-1…11 exports). Its pixel size at 1440 places it
   * over the collage slot; the separate frame and photo window are skipped.
   */
  framed?: { width: number; height: number };
}

export interface GallerySection {
  sectionId: string;
  /** Plain-text heading ("Discover Our Gallery Moments."). */
  heading: string;
  /** "DISCOVER OUR GALLERY / MOMENTS." with the highlighted word as `outline-highlight`. */
  headingLines: HeadingLine[];
  highlightedWord: string;
  description: string;
  /** Photographs in collage order; the homepage composition shows at most eleven. */
  images: GalleryImage[];
  ctaLabel: string;
  ctaUrl: string;
  decorativeAssets: {
    /** Camera-carrying mascot standing on the yellow panel. */
    mascot: ImageAsset;
  };
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export interface HomepageContent {
  hero: HeroContent;
  heartbeat: HeartbeatContent;
  advertisingStory: AdvertisingStoryContent;
  education: EducationSection;
  industryGrowth: IndustryGrowthSection;
  membership: MembershipSection;
  upcomingEvents: UpcomingEventsSection;
  gallery: GallerySection;
}

/** The Advertising DNA and MADDYS pair, of which one may be unpublished. */
export type StorySections = Pick<AdvertisingStoryContent, 'decorativeAssets'> & Partial<AdvertisingStoryContent>;

/** What the page draws. A section missing here is not published, and is left out. */
export type HomepageSections = Partial<Omit<HomepageContent, 'advertisingStory'>> & { advertisingStory?: StorySections };
