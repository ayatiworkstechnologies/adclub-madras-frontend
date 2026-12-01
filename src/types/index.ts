export type Role =
  | 'public'
  | 'individual'
  | 'corporate'
  | 'student'
  | 'editor'
  | 'publisher'
  | 'admin';

export type MemberRole = Extract<Role, 'individual' | 'corporate' | 'student'>;
export type AdminRole = Extract<Role, 'editor' | 'publisher' | 'admin'>;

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
