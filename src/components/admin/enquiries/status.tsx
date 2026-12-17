import { Tag, type TagTone } from '@/components/admin/ui/Tag';
import type { EnquirySource, EnquiryStatus } from '@/types/admin';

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

/** Which form an enquiry came from. */
export const SOURCE_LABELS: Record<EnquirySource, string> = { contact: 'Contact form', pgda: 'PGDA' };
export const SOURCE_OPTIONS = (Object.keys(SOURCE_LABELS) as EnquirySource[]).map((value) => ({ value, label: SOURCE_LABELS[value] }));
