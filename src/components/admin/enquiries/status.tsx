import { Tag, type TagTone } from '@/components/admin/ui/Tag';
import type { EnquirySource, EnquiryStatus, JobState } from '@/types/admin';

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

const JOB_STATES: Record<JobState, { label: string; tone: TagTone }> = {
  waiting: { label: 'Job to check', tone: 'attention' },
  draft: { label: 'Job draft', tone: 'neutral' },
  published: { label: 'Job published', tone: 'positive' },
  rejected: { label: 'Job rejected', tone: 'muted' },
};

export function JobTag({ state }: { state: JobState }) {
  return <Tag tone={JOB_STATES[state].tone}>{JOB_STATES[state].label}</Tag>;
}

/** Which form an enquiry came from. */
export const SOURCE_LABELS: Record<EnquirySource, string> = { contact: 'Contact form', pgda: 'PGDA', job: 'Post a Job' };
export const SOURCE_OPTIONS = (Object.keys(SOURCE_LABELS) as EnquirySource[]).map((value) => ({ value, label: SOURCE_LABELS[value] }));
