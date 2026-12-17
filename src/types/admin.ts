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
export type EnquirySource = 'pgda' | 'contact';

/** Someone who filled in a form on the website. */
export interface EnquiryItem {
  id: number;
  source: EnquirySource;
  status: EnquiryStatus;
  name: string;
  email: string;
  /** The contact number, from either form. */
  mobile: string;
  /** PGDA only. */
  profile: string;
  /** Contact form only; may be empty. */
  company: string;
  /** Contact form only. */
  message: string;
  note: string;
  created_at: string;
  handled_at: string | null;
  handled_by: string | null;
}

export interface EnquiryPage {
  items: EnquiryItem[];
  total: number;
  page: number;
  page_size: number;
  /** Not answered yet, whatever the filters are. */
  new: number;
}
