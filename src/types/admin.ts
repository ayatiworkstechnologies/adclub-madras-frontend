import type { SectionStatus } from './content';

/** `GET /admin/dashboard/summary`. Sections the user may not see are null. */
export interface DashboardSummary {
  own_access: { session_expires_at: string; active_sessions: number; permissions: string[] };
  accounts: {
    total: number;
    disabled: number;
    by_role: { code: string; name: string; accounts: number }[];
    recent_sign_ins: RecentSignIn[];
  } | null;
  security: { accounts_signed_in: number; failed_logins: number; failed_logins_window_minutes: number } | null;
  content: {
    sections_published: number;
    collections: { page_slug: string; key: string; label: string; published: number }[];
    /** Sections and records with changes that are not on the website. */
    drafts: number;
    recent_drafts: RecentDraft[];
  } | null;
  enquiries: { new: number; jobs_waiting: number; recent_jobs: RecentJob[] } | null;
  activity: AuditItem[] | null;
}

export interface RecentDraft {
  page_slug: string;
  page_title: string;
  key: string;
  label: string;
  status: SectionStatus;
  updated_at: string | null;
  updated_by: string | null;
}

export interface RecentJob {
  id: number;
  title: string;
  company: string;
  created_at: string;
  state: JobState;
}

/** An entry of the activity log, already put into words by the backend. */
export interface AuditItem {
  id: number;
  created_at: string;
  /** Null: the website or an import, not a person. */
  administrator: string | null;
  action: string;
  module: string;
  detail: string;
}

export interface AuditPage {
  items: AuditItem[];
  total: number;
  page: number;
  page_size: number;
}

interface Choice {
  value: string;
  label: string;
}

export interface AuditFilters {
  modules: Choice[];
  actions: Choice[];
  administrators: Choice[];
}

/** An account of someone who works in the CMS. */
export interface UserItem {
  id: number;
  full_name: string;
  email: string;
  /** Role codes: one, unless set up by hand. */
  roles: string[];
  is_active: boolean;
  active_sessions: number;
  last_login_at: string | null;
  created_at: string;
}

export interface UserPage {
  items: UserItem[];
  total: number;
  page: number;
  page_size: number;
}

/** Opens the page where an account's owner chooses a password. The token is shown once. */
export interface PasswordLink {
  token: string;
  expires_at: string;
}

export interface RoleItem {
  code: string;
  name: string;
  description: string | null;
  permissions: string[];
}

export interface PermissionItem {
  code: string;
  name: string;
}

export interface RecentSignIn {
  id: number;
  full_name: string;
  roles: string[];
  last_login_at: string;
}

export type MediaKind = 'image' | 'document';

/** An item in the media library. CMS records store its `id`. */
export interface MediaItem {
  id: number;
  kind: MediaKind;
  title: string;
  alt: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  /** Image dimensions; null for documents. `web_*` is the optimised copy the website uses. */
  width: number | null;
  height: number | null;
  web_width: number | null;
  web_height: number | null;
  web_size_bytes: number | null;
  is_public: boolean;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
  preview_url: string;
  thumb_url: string | null;
  original_url: string;
  /** Null until the item is made public. */
  public_url: string | null;
}

export interface MediaDetail extends MediaItem {
  checksum: string;
  usages: { label: string; name: string | null }[];
}

export interface MediaPage {
  items: MediaItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface MediaLimits {
  max_image_bytes: number;
  max_document_bytes: number;
  max_files_per_upload: number;
}

/** `spam` is what the website's form took for a robot, or what someone marked as such. */
export type EnquiryStatus = 'new' | 'contacted' | 'closed' | 'spam';
export type EnquirySource = 'pgda' | 'contact' | 'job';

/** Where a job sent with the Post a Job form stands. Publishing its listing is the approval. */
export type JobState = 'waiting' | 'draft' | 'published' | 'rejected';

/** Someone who filled in a form on the website. */
export interface EnquiryItem {
  id: number;
  source: EnquirySource;
  status: EnquiryStatus;
  name: string;
  email: string;
  /** The contact number, from either form. */
  mobile: string;
  /** PGDA: the profile. Post a Job: the job title. */
  profile: string;
  /** Contact form (may be empty) and Post a Job. */
  company: string;
  /** Contact form: the message. Post a Job: the role's details. */
  message: string;
  /** Post a Job: the logo in the media library. */
  logo_id: number | null;
  /** Post a Job only. `key` is the listing on the careers page, while there is one. */
  job: { state: JobState; key: string | null } | null;
  note: string;
  created_at: string;
  handled_at: string | null;
  handled_by: string | null;
  /** The email to staff about it. Null for spam and for enquiries from before it was tracked. */
  notify_status: 'pending' | 'sending' | 'sent' | 'failed' | 'off' | null;
  /** The mail server's answer to the last failed attempt. */
  notify_error: string;
  notify_attempted_at: string | null;
}

export interface EnquiryPage {
  items: EnquiryItem[];
  total: number;
  page: number;
  page_size: number;
  /** Not answered yet, whatever the filters are. */
  new: number;
}
