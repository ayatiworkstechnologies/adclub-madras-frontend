import {
  BriefcaseBusiness,
  CalendarDays,
  ChartColumn,
  ContactRound,
  FileChartColumn,
  FolderOpen,
  Gauge,
  GraduationCap,
  House,
  IdCard,
  Images,
  Inbox,
  Landmark,
  Megaphone,
  Newspaper,
  NotebookText,
  PanelsTopLeft,
  PlugZap,
  ScrollText,
  Settings2,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';

export interface AdminModule {
  slug: string;
  /** Path under `/admin`, when it is not the slug. */
  path?: string;
  label: string;
  description: string;
  icon: LucideIcon;
  /** Hides the module from users who could not use it. The API enforces the same permission. */
  permission: string;
  /** Set to true in the same change that adds the module's page. Until then it is shown, but never linked. */
  available: boolean;
}

export interface AdminModuleGroup {
  label: string;
  modules: AdminModule[];
}

/** The single source for the sidebar, breadcrumbs and dashboard directory. */
export const ADMIN_GROUPS: AdminModuleGroup[] = [
  {
    label: 'Website content',
    modules: [
      { slug: 'pages', label: 'Pages', description: 'Edit, preview and publish page sections', icon: PanelsTopLeft, permission: 'content.view', available: true },
      { slug: 'homepage', path: 'pages/homepage', label: 'Homepage', description: 'Hero, story, highlights and featured sections', icon: House, permission: 'content.view', available: true },
      { slug: 'about', path: 'pages/about', label: 'About Us', description: 'History, presidents, committee and facilities', icon: Landmark, permission: 'content.view', available: true },
      { slug: 'events', path: 'pages/events/events', label: 'Events', description: 'Calendar listings, posters and event details', icon: CalendarDays, permission: 'content.view', available: true },
      { slug: 'gallery', path: 'pages/gallery/albums', label: 'Gallery', description: 'Photo albums from club events', icon: Images, permission: 'content.view', available: true },
      { slug: 'membership', path: 'pages/membership', label: 'Membership', description: 'Benefits, eligibility and fee details', icon: IdCard, permission: 'content.view', available: true },
      { slug: 'careers', path: 'pages/careers/listings', label: 'Careers', description: 'Job listings and careers page copy', icon: BriefcaseBusiness, permission: 'content.view', available: true },
      { slug: 'news', path: 'pages/press/articles', label: 'Press', description: 'Press coverage of the club', icon: Newspaper, permission: 'content.view', available: true },
      { slug: 'headline', path: 'pages/headline/issues', label: 'Headline', description: 'Newsletter issues and their PDFs', icon: NotebookText, permission: 'content.view', available: true },
    ],
  },
  {
    label: 'PGDA',
    modules: [
      { slug: 'programmes', path: 'pages/pgda', label: 'PGDA Content', description: 'Curriculum, faculty, highlights and admissions', icon: GraduationCap, permission: 'content.view', available: true },
      { slug: 'pgda-leads', path: 'pgda/leads', label: 'PGDA Leads', description: 'Enquiries from the PGDA page: status, follow-ups and owners', icon: ContactRound, permission: 'enquiries.view', available: true },
      { slug: 'pgda-reports', path: 'pgda/reports', label: 'PGDA Reports', description: 'Leads by campaign and source, trends and enrolments', icon: ChartColumn, permission: 'enquiries.view', available: true },
    ],
  },
  {
    label: 'Digital Marketing',
    modules: [
      { slug: 'meta-ads', path: 'marketing/meta-ads', label: 'Meta Ads Dashboard', description: 'Spend, reach, clicks and leads from Facebook and Instagram ads', icon: Gauge, permission: 'enquiries.view', available: true },
      { slug: 'meta-campaigns', path: 'marketing/campaigns', label: 'Campaigns', description: 'Meta campaigns, their ad sets and ads, read-only', icon: Megaphone, permission: 'enquiries.view', available: true },
      { slug: 'meta-reports', path: 'marketing/reports', label: 'Campaign Reports', description: 'Daily, weekly and monthly results, website leads against Meta leads', icon: FileChartColumn, permission: 'enquiries.view', available: true },
      { slug: 'meta-integration', path: 'marketing/integration', label: 'Integration Settings', description: 'Meta connection, sync status and campaign links', icon: PlugZap, permission: 'settings.manage', available: true },
    ],
  },
  {
    label: 'Management',
    modules: [
      { slug: 'enquiries', label: 'Enquiries', description: 'Contact messages, PGDA enquiries and submitted jobs', icon: Inbox, permission: 'enquiries.view', available: true },
      { slug: 'media', label: 'Media Library', description: 'Images and documents used on the site', icon: FolderOpen, permission: 'media.view', available: true },
      { slug: 'users', label: 'Users & Roles', description: 'CMS accounts and what they can do', icon: UsersRound, permission: 'users.view', available: true },
    ],
  },
  {
    label: 'Settings',
    modules: [
      { slug: 'settings', label: 'Site Settings', description: 'Identity, menus, footer, contact details, social links and policies', icon: Settings2, permission: 'content.view', available: true },
      { slug: 'audit-log', label: 'Audit Logs', description: 'Who changed what, and when', icon: ScrollText, permission: 'audit.view', available: true },
    ],
  },
];

export const moduleHref = (m: AdminModule) => `/admin/${m.path ?? m.slug}`;

/** Groups with only the modules these permissions allow. Empty groups are dropped. */
export function visibleGroups(permissions: string[]): AdminModuleGroup[] {
  return ADMIN_GROUPS.map((g) => ({ ...g, modules: g.modules.filter((m) => permissions.includes(m.permission)) })).filter((g) => g.modules.length > 0);
}

/** The module a path such as `/admin/events/12` belongs to. */
export function findModule(pathname: string, permissions: string[]): { group: AdminModuleGroup; module: AdminModule } | null {
  const inside = (m: AdminModule) => pathname === moduleHref(m) || pathname.startsWith(`${moduleHref(m)}/`);
  const found = visibleGroups(permissions).flatMap((group) => group.modules.filter(inside).map((module) => ({ group, module })));
  // The most exact one: the homepage's address lies inside that of Pages.
  return found.sort((a, b) => moduleHref(b.module).length - moduleHref(a.module).length)[0] ?? null;
}

const ROLE_LABELS: Record<string, string> = { super_admin: 'Super Admin', admin: 'Admin', publisher: 'Publisher', editor: 'Editor' };

/** Role names for display, most senior first. */
export const roleLabels = (codes: string[]) =>
  Object.keys(ROLE_LABELS)
    .filter((c) => codes.includes(c))
    .map((c) => ROLE_LABELS[c]);
