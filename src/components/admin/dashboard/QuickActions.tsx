import { CalendarPlus, FileCheck2, ImageUp, Images, Inbox, Newspaper, UserPlus, type LucideIcon } from 'lucide-react';
import { AdminLinkButton } from '@/components/admin/ui/Button';
import { Panel } from '@/components/admin/ui/Panel';

/** Common tasks, each shown only to those whose role allows it. */
const ACTIONS: { label: string; href: string; icon: LucideIcon; permission: string }[] = [
  { label: 'Review drafts', href: '/admin/pages', icon: FileCheck2, permission: 'content.publish' },
  { label: 'Read enquiries', href: '/admin/enquiries', icon: Inbox, permission: 'enquiries.view' },
  { label: 'Add an event', href: '/admin/pages/events/events', icon: CalendarPlus, permission: 'content.edit' },
  { label: 'Add an album', href: '/admin/pages/gallery/albums', icon: Images, permission: 'content.edit' },
  { label: 'Add a press article', href: '/admin/pages/press/articles', icon: Newspaper, permission: 'content.edit' },
  { label: 'Upload media', href: '/admin/media', icon: ImageUp, permission: 'media.upload' },
  { label: 'Add an administrator', href: '/admin/users', icon: UserPlus, permission: 'users.manage' },
];

export function QuickActions({ permissions }: { permissions: string[] }) {
  const allowed = ACTIONS.filter((a) => permissions.includes(a.permission));
  if (allowed.length === 0) return null;
  return (
    <Panel title="Quick actions">
      <ul className="flex flex-wrap gap-3">
        {allowed.map(({ label, href, icon: Icon }) => (
          <li key={label} className="@max-md:w-full">
            <AdminLinkButton href={href} className="w-full">
              <Icon aria-hidden size={18} />
              {label}
            </AdminLinkButton>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
