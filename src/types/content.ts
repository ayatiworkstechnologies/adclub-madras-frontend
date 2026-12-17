import type { MediaItem, MediaKind } from './admin';

/** `empty` never edited, `draft` not on the website, `changed` live with newer unpublished changes. */
export type SectionStatus = 'empty' | 'draft' | 'published' | 'changed';

export interface SectionSummary {
  key: string;
  label: string;
  description: string;
  status: SectionStatus;
  /** Sent back with every change, so that nobody overwrites work they have not seen. */
  version: number;
  updated_at: string | null;
  updated_by: string | null;
  published_at: string | null;
  published_by: string | null;
}

/** After publishing: false when the website did not confirm the change, null when it had nothing to do. */
export type SiteRefreshed = boolean | null;

export interface PageSummary {
  slug: string;
  title: string;
  description: string;
  /** Address on the website, if it has one. */
  path: string | null;
  sections: SectionSummary[];
  collections: CollectionSummary[];
  site_refreshed: SiteRefreshed;
}

/** A list whose records are edited, ordered and published one by one. */
export interface CollectionSummary {
  key: string;
  label: string;
  description: string;
  /** What one record is called, e.g. "president". */
  item: string;
  total: number;
  published: number;
  /** Records with unpublished changes. */
  waiting: number;
  /** The order here is not the one on the website. */
  order_changed: boolean;
}

export interface RecordSummary extends SectionSummary {
  photo: MediaItem | null;
  /** Values the list filters on, such as `{ when: 'past' }`. */
  facts: Record<string, string>;
}

export interface CollectionDetail extends CollectionSummary {
  page_slug: string;
  page_title: string;
  /** The section that shows these records. They are only visible while it is published. */
  section_label: string;
  section_published: boolean;
  /** The field that names a record. */
  title_field: ContentField & { type: 'text' };
  /** False when the records keep the order of their content, such as their date. */
  orderable: boolean;
  /** Filters for the list, matched against each record's `facts`. */
  filters: { id: string; label: string; options: { value: string; label: string }[] }[];
  records: RecordSummary[];
  site_refreshed: SiteRefreshed;
}

export type ContentValue = string | number | boolean | null | ContentData[] | number[];
export interface ContentData {
  [field: string]: ContentValue;
}

interface FieldBase {
  name: string;
  label: string;
  hint: string;
  /** Needed to publish. Drafts may leave it empty. */
  required: boolean;
}

/** A form field, described by the backend from the section's content model. */
export type ContentField =
  | (FieldBase & { type: 'text'; max: number; multiline: boolean; input?: 'date' | 'time' })
  | (FieldBase & { type: 'link' })
  | (FieldBase & { type: 'choice'; options: { value: string; label: string }[] })
  | (FieldBase & { type: 'toggle' })
  | (FieldBase & { type: 'media'; kind: MediaKind })
  /** Files in order, such as an album's photographs. `cover_field` names a sibling `media` field that can be set from the list. */
  | (FieldBase & { type: 'media_list'; kind: MediaKind; max: number; cover_field?: string })
  /** A record of another page's collection, stored by its id. */
  | (FieldBase & { type: 'record'; page: string; collection: string })
  | (FieldBase & { type: 'items'; item: string; max: number; fields: ContentField[]; blank: ContentData });

export type MediaById = Record<string, MediaItem>;

export interface SectionDetail extends SectionSummary {
  page_slug: string;
  page_title: string;
  /** Set when this is a record of a collection, not a section. */
  collection: { key: string; label: string } | null;
  fields: ContentField[];
  data: ContentData;
  revision: number | null;
  media: MediaById;
  missing_media: number;
  /** Saved values that break rules made since they were saved: kept, and shown as errors. */
  problems: { path: (string | number)[]; message: string }[];
  site_refreshed: SiteRefreshed;
}

export interface RevisionSummary {
  number: number;
  created_at: string;
  created_by: string | null;
  restored_from: number | null;
  is_draft: boolean;
  is_published: boolean;
}

export interface RevisionPage {
  items: RevisionSummary[];
  total: number;
  page: number;
  page_size: number;
}

export interface RevisionDetail extends RevisionSummary {
  data: ContentData;
  media: MediaById;
  problems: { path: (string | number)[]; message: string }[];
}

/** A media field as the website receives it. */
export interface PublishedMedia {
  url: string;
  /** A small copy (the same file for documents). */
  thumb: string;
  mime_type: string;
  width: number | null;
  height: number | null;
  alt: string;
}

export interface PublishedSeo {
  title: string;
  description: string;
  share_image: PublishedMedia | null;
  hide_from_search: boolean;
}

/** `GET /content/{slug}`, and the same shape from the preview endpoint. Unpublished sections are absent. */
export interface PublishedPage {
  slug: string;
  sections: Record<string, unknown>;
  /** Records by collection, in order. A collection is absent while the section that shows it is. */
  collections: Record<string, ({ id: string } & Record<string, unknown>)[]>;
  seo: PublishedSeo | null;
}
