import { cn } from '@/lib/utils/cn';
import type { ContentStatus } from '@/types';

const styles: Record<ContentStatus, string> = {
  draft: 'bg-cream-dark text-ink',
  review: 'bg-warning text-ink',
  published: 'bg-green text-white',
};

export function StatusBadge({ status }: { status: ContentStatus }) {
  return (
    <span className={cn('inline-block border-2 border-ink px-2 py-0.5 text-caption font-semibold', styles[status])}>
      {status[0].toUpperCase() + status.slice(1)}
    </span>
  );
}
