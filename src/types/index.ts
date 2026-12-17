/** Signed-in identity, as returned by the backend's `GET /auth/me`. Shared by every portal. */
export interface CurrentUser {
  id: number;
  full_name: string;
  email: string;
  /** Role codes, e.g. `super_admin`, `editor`. For display and navigation only. */
  roles: string[];
  /** Permission codes, e.g. `content.publish`. Use these for access decisions. */
  permissions: string[];
}

export type ContentStatus = 'draft' | 'review' | 'published';

export interface EventSummary {
  id: string;
  slug: string;
  title: string;
  tag?: string;        // e.g. #ADTALKS
  date: string;        // ISO
  isMembersOnly?: boolean;
}

export interface ApiError {
  status: number;
  message: string;
}
