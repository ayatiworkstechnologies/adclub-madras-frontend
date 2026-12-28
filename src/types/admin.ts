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

/** Where a PGDA enquirer stands, from first contact to enrolment. */
export type LeadStatus = 'new' | 'contacted' | 'follow_up' | 'applied' | 'enrolled' | 'not_interested';

/** The UTM parameters a PGDA enquiry arrived with. All empty: Direct / Unattributed. */
export interface LeadCampaign {
  source: string;
  medium: string;
  campaign: string;
  content: string;
  term: string;
}

export interface StaffMember {
  id: number;
  full_name: string;
}

export interface LeadNote {
  id: number;
  body: string;
  author: string | null;
  created_at: string;
}

/** A PGDA enquiry, seen as a lead. */
export interface LeadItem {
  id: number;
  status: EnquiryStatus;
  lead_status: LeadStatus;
  name: string;
  email: string;
  mobile: string;
  profile: string;
  campaign: LeadCampaign;
  assigned_to: StaffMember | null;
  /** A date, `YYYY-MM-DD`. */
  follow_up_on: string | null;
  /** How many follow-up notes it has. */
  notes: number;
  created_at: string;
  handled_at: string | null;
  handled_by: string | null;
  notify_status: EnquiryItem['notify_status'];
}

export interface LeadDetail extends LeadItem {
  /** The one team note from the Enquiries screen. */
  note: string;
  /** Follow-up notes, newest first. */
  history: LeadNote[];
}

export interface LeadPage {
  items: LeadItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface LeadFilterChoices {
  /** An empty string stands for Direct / Unattributed. */
  sources: string[];
  campaigns: string[];
}

export interface ReportCount {
  key: string;
  label: string;
  leads: number;
  enrolled: number;
}

export interface TrendPoint {
  /** The first day of the day, week (Monday) or month. */
  start: string;
  leads: number;
  enrolled: number;
}

export interface CampaignReport {
  date_from: string | null;
  date_to: string | null;
  total: number;
  enrolled: number;
  /** Enrolled as a share of all leads, 0 to 1. */
  /** null: no leads in the period */
  conversion: number | null;
  by_status: ReportCount[];
  by_source: ReportCount[];
  by_campaign: ReportCount[];
  daily: TrendPoint[];
  weekly: TrendPoint[];
  monthly: TrendPoint[];
}

/* --- Meta Ads (Digital Marketing) ------------------------------------------------------------ */

export type MetaState = 'not_configured' | 'never_synced' | 'syncing' | 'connected' | 'needs_reconnecting' | 'error';

export interface MetaAccount {
  id: string;
  name: string;
  currency: string;
  timezone: string;
  status: string;
}

export interface MetaConnection {
  state: MetaState;
  configured: boolean;
  api_version: string;
  account: MetaAccount | null;
  running: boolean;
  last_success_at: string | null;
  last_attempt_at: string | null;
  last_error: string | null;
  stale: boolean;
  coverage_from: string | null;
  coverage_to: string | null;
  token_expires_at: string | null;
  token_never_expires: boolean | null;
  scopes: string[] | null;
  warnings: string[];
}

/** null: Meta did not report it, or there was nothing to divide by. Never shown as 0. */
export interface MetaMetrics {
  spend: number | null;
  impressions: number | null;
  clicks: number | null;
  link_clicks: number | null;
  /** Link clicks ÷ impressions, a fraction */
  ctr: number | null;
  cpc: number | null;
  meta_leads: number | null;
  meta_cpl: number | null;
  website_leads: number;
  /** Website leads now at each stage (their current status) */
  contacted: number;
  follow_up: number;
  applied: number;
  enrolled: number;
  website_cpl: number | null;
  /** Spend ÷ enrolled */
  cost_per_enrolment: number | null;
  conversion: number | null;
}

/** The Meta details as Integration Settings shows them. The token and app secret never come back. */
export interface MetaCredentials {
  /** server: the API's settings file (read-only here); cms: entered in Integration Settings; null: none */
  source: 'server' | 'cms' | null;
  /** False until the server has CREDENTIALS_KEY */
  can_save: boolean;
  /** Saved, but this server can no longer decrypt them */
  unreadable: boolean;
  ad_account_id: string;
  app_id: string;
  /** The token's last 4 characters */
  token_hint: string;
  app_secret_set: boolean;
  updated_at: string | null;
  updated_by: string | null;
}

export interface MetaCredentialsInput {
  ad_account_id: string;
  /** Empty: keep the saved token */
  access_token: string;
  app_id: string;
  /** Empty: keep the saved secret for the same app */
  app_secret: string;
}

export interface MetaPoint {
  start: string;
  synced: boolean;
  spend: number | null;
  impressions: number | null;
  reach: number | null;
  link_clicks: number | null;
  meta_leads: number | null;
  website_leads: number;
  enrolled: number;
}

export interface MetaPlatformRow {
  key: string;
  label: string;
  metrics: MetaMetrics;
}

export interface MetaCampaignRow {
  id: string;
  name: string;
  objective: string;
  status: string;
  effective_status: string;
  adsets: number;
  ads: number;
  metrics: MetaMetrics;
}

interface MetaPeriod {
  status: MetaConnection;
  currency: string;
  timezone: string;
  date_from: string;
  date_to: string;
  coverage_from: string | null;
  coverage_to: string | null;
  complete: boolean;
  reach: number | null;
  reach_as_of: string | null;
  daily: MetaPoint[];
}

export interface MetaReport extends MetaPeriod {
  campaign: string;
  totals: MetaMetrics;
  weekly: MetaPoint[];
  monthly: MetaPoint[];
  platforms: MetaPlatformRow[];
  campaigns: MetaCampaignRow[];
}

export interface MetaAdSetRow {
  id: string;
  name: string;
  status: string;
  effective_status: string;
  optimization_goal: string;
  ads: number;
  metrics: MetaMetrics;
}

export interface MetaAdRow {
  id: string;
  name: string;
  adset_id: string;
  adset_name: string;
  status: string;
  effective_status: string;
  metrics: MetaMetrics;
}

export interface MetaCampaignDetail extends MetaPeriod {
  campaign: MetaCampaignRow;
  start_time: string | null;
  stop_time: string | null;
  adsets: MetaAdSetRow[];
  ads: MetaAdRow[];
}

export interface MetaSyncRun {
  id: number;
  kind: 'scheduled' | 'manual' | 'backfill';
  status: 'running' | 'succeeded' | 'partial' | 'failed';
  date_from: string;
  date_to: string;
  rows: number;
  error_code: string;
  message: string;
  requested_by: string | null;
  started_at: string;
  finished_at: string | null;
}

export interface MetaCampaignLink {
  id: number;
  utm_campaign: string;
  campaign_id: string;
  campaign_name: string;
  created_at: string;
}

export interface MetaIntegration {
  status: MetaConnection;
  runs: MetaSyncRun[];
  links: MetaCampaignLink[];
  unlinked: { utm_campaign: string; leads: number }[];
  campaigns: { id: string; name: string }[];
  url_parameters: string;
}
