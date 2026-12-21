import type { Column } from '@/components/admin/ui/DataTable';
import { formatDateTime } from '@/lib/admin/format';
import type { AuditItem } from '@/types/admin';

/** Columns of the activity log, also used on the dashboard. */
export const activityColumns: Column<AuditItem>[] = [
  { id: 'time', header: 'Time', cell: (a) => <time dateTime={a.created_at}>{formatDateTime(a.created_at)}</time> },
  { id: 'administrator', header: 'Administrator', cell: (a) => (a.administrator ? <span className="font-semibold">{a.administrator}</span> : <span className="text-ink/75">Website or import</span>) },
  {
    id: 'action',
    header: 'Action',
    cell: (a) => (
      <>
        {a.action}
        {a.detail && <span className="block text-base text-ink/75">{a.detail}</span>}
      </>
    ),
  },
  { id: 'module', header: 'Module', cell: (a) => a.module },
];
