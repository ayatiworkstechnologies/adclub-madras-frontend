/** Portal entry permissions. `member.access` is granted by the Member Portal module later. */
export const ADMIN_ACCESS = 'admin.access';
export const MEMBER_ACCESS = 'member.access';

const PORTALS = [
  { prefix: '/admin', permission: ADMIN_ACCESS, home: '/admin/dashboard' },
  // Full-width draft previews, outside the admin shell
  { prefix: '/cms-preview', permission: ADMIN_ACCESS, home: '/admin/dashboard' },
  { prefix: '/member', permission: MEMBER_ACCESS, home: '/member/dashboard' },
];

/** The portal a path belongs to, if any. */
export const portalFor = (path: string) => PORTALS.find((p) => path === p.prefix || path.startsWith(`${p.prefix}/`));

/**
 * Where to go after signing in: the requested page when it is inside a portal
 * the user may open, else their first portal, else null. Matching known path
 * prefixes also rules out open redirects (`//evil.example`, `https:…`).
 */
export function resolveLandingPath(permissions: string[], next: string | null): string | null {
  const requested = next ? portalFor(next) : undefined;
  if (next && requested && permissions.includes(requested.permission)) return next;
  return PORTALS.find((p) => permissions.includes(p.permission))?.home ?? null;
}

/** Which media controls to show. The API enforces the same permissions itself. */
export const mediaAbilities = (permissions: string[]) => ({
  canUpload: permissions.includes('media.upload'),
  canPublish: permissions.includes('content.publish'),
  canDelete: permissions.includes('media.delete'),
});

/** Pages shared by the whole website. Changing them takes a permission of its own. */
const SETTINGS_PAGES = ['settings', 'legal'];

/** Which page-editing controls to show on the CMS page `slug`. The API enforces the same permissions itself. */
export const contentAbilities = (permissions: string[], slug: string) => {
  const allowed = !SETTINGS_PAGES.includes(slug) || permissions.includes('settings.manage');
  return {
    canEdit: allowed && permissions.includes('content.edit'),
    canPublish: allowed && permissions.includes('content.publish'),
    canUpload: permissions.includes('media.upload'),
  };
};
export type ContentAbilities = ReturnType<typeof contentAbilities>;
