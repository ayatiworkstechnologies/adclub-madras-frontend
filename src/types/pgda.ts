import type { Headline } from '@/data/pgdam';

interface Heading {
  /** The headline in one line, for screen readers. */
  heading: string;
  lines: Headline;
}

export interface PgdaPicture {
  src: string;
  alt: string;
  width: number;
  height: number;
}

interface PgdaLink {
  label: string;
  href: string;
}

export interface CurriculumModule {
  title: string;
  text: string;
  topics: string[];
}

export interface FacultyMember {
  id: string;
  name: string;
  role: string;
  module: string;
  /** Without one, the card shows initials. */
  photo?: string;
}

export interface Pillar {
  title: string;
  text: string;
  image?: PgdaPicture;
}

export interface PgdaAdmissions extends Heading {
  body: string;
  enquiryLabel: string;
  phone: PgdaLink;
  form: {
    title: string;
    profileLabel: string;
    profiles: string[];
    submit: string;
  };
}

export interface PgdaNav {
  links: PgdaLink[];
  cta?: PgdaLink;
}

/** The PGDA page. With the CMS on, a section that is not published is absent and must not be drawn. */
export interface PgdaPageSections {
  nav: PgdaNav;
  hero?: Heading & { intro: string; primaryCta?: PgdaLink; secondaryCta?: PgdaLink; portrait: PgdaPicture };
  stats?: { value: string; label: string }[];
  about?: Heading & { body: string[]; note: string[]; features: { icon: string; title: string; text: string }[] };
  industry?: Heading & { body: string; image: PgdaPicture };
  batch?: Heading & { facts: { value: string; title: string; text: string }[]; pillars: Pillar[] };
  execution?: Heading & { body: string; image: PgdaPicture };
  curriculum?: Heading & { body: string; note: string; modules: CurriculumModule[] };
  faculty?: Heading & { body: string; people: FacultyMember[] };
  audience?: Heading & { body: string; groups: { title: string; text: string }[] };
  admissions?: PgdaAdmissions;
}
