import {
  BriefcaseBusiness,
  CalendarDays,
  FolderOpen,
  GraduationCap,
  House,
  IdCard,
  Images,
  Inbox,
  Landmark,
  Newspaper,
  PanelsTopLeft,
  ScrollText,
  Settings2,
  Trophy,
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
      { slug: 'programmes', path: 'pages/pgda', label: 'PGDA', description: 'Curriculum, faculty, highlights and admissions', icon: GraduationCap, permission: 'content.view', available: true },
      { slug: 'events', path: 'pages/events/events', label: 'Events', description: 'Calendar listings, posters and event details', icon: CalendarDays, permission: 'content.view', available: true },
      { slug: 'gallery', path: 'pages/gallery/albums', label: 'Gallery', description: 'Photo albums from club events', icon: Images, permission: 'content.view', available: true },
      { slug: 'maddys', label: 'MADDYS', description: 'Public page for the awards', icon: Trophy, permission: 'content.view', available: false },
      { slug: 'membership', label: 'Membership', description: 'Benefits and fee details', icon: IdCard, permission: 'content.view', available: false },
      { slug: 'careers', label: 'Careers', description: 'Job listings and careers page copy', icon: BriefcaseBusiness, permission: 'content.view', available: false },
      { slug: 'news', label: 'News', description: 'Press coverage and Headline newsletters', icon: Newspaper, permission: 'content.view', available: false },
    ],
  },
  {
    label: 'Management',
    modules: [
      { slug: 'enquiries', label: 'Enquiries', description: 'People who ask about PGDA on the website', icon: Inbox, permission: 'enquiries.view', available: true },
      { slug: 'media', label: 'Media Library', description: 'Images and documents used on the site', icon: FolderOpen, permission: 'media.view', available: true },
      { slug: 'users', label: 'Users & Roles', description: 'CMS accounts and what they can do', icon: UsersRound, permission: 'users.view', available: false },
    ],
  },
  {
    label: 'Settings',
    modules: [
      { slug: 'settings', label: 'Site Settings', description: 'Contact details, menus and social links', icon: Settings2, permission: 'settings.manage', available: false },
      { slug: 'audit-log', label: 'Audit Logs', description: 'Who changed what, and when', icon: ScrollText, permission: 'audit.view', available: false },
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
