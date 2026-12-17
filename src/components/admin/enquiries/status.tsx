import { Tag, type TagTone } from '@/components/admin/ui/Tag';
import type { EnquiryStatus } from '@/types/admin';

const STATUSES: Record<EnquiryStatus, { label: string; tone: TagTone }> = {
  new: { label: 'New', tone: 'attention' },
  contacted: { label: 'Contacted', tone: 'positive' },
  closed: { label: 'Closed', tone: 'neutral' },
  spam: { label: 'Spam', tone: 'muted' },
};

export const STATUS_OPTIONS = Object.entries(STATUSES).map(([value, { label }]) => ({ value, label }));

export function EnquiryTag({ status }: { status: EnquiryStatus }) {
  return <Tag tone={STATUSES[status].tone}>{STATUSES[status].label}</Tag>;
}
