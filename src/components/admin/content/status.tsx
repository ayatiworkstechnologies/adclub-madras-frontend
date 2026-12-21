import { Tag, type TagTone } from '@/components/admin/ui/Tag';
import type { CollectionSummary, SectionStatus } from '@/types/content';

const STATUS: Record<SectionStatus, { label: string; tone: TagTone }> = {
  empty: { label: 'Not started', tone: 'muted' },
  draft: { label: 'Draft', tone: 'neutral' },
  published: { label: 'Published', tone: 'positive' },
  changed: { label: 'Unpublished changes', tone: 'attention' },
};

export const StatusTag = ({ status }: { status: SectionStatus }) => <Tag tone={STATUS[status].tone}>{STATUS[status].label}</Tag>;

/** What a collection has that is not on the website yet. */
export function CollectionState({ collection: { waiting, order_changed } }: { collection: CollectionSummary }) {
  if (!waiting && !order_changed) return 'Nothing';
  return <Tag tone="attention">{[waiting > 0 && `${waiting} to publish`, order_changed && 'new order'].filter(Boolean).join(', ')}</Tag>;
}

/** Has a draft that is not on the website yet. */
export const hasUnpublished = (status: SectionStatus) => status === 'draft' || status === 'changed';

export const previewPath = (slug: string) => `/cms-preview/${slug}`;
/** Previews share one tab, so it is refreshed rather than multiplied. */
export const PREVIEW_TAB = 'cms-preview';

/** One plain sentence under the status: what is saved, and what is on the website. */
export function stateLine(status: SectionStatus, dirty: boolean, canPublish: boolean): string {
  if (dirty) return 'You have changes that are not saved yet';
  if (status === 'published') return 'The website shows this version';
  if (status === 'empty') return 'Nothing saved yet';
  return canPublish ? 'Saved as a draft. Publish to put it on the website' : 'Saved as a draft. A publisher puts it on the website';
}
