import { Button } from '@/components/ui/Button';

interface Props {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export function EmptyState({ title, description, actionLabel, actionHref }: Props) {
  return (
    <div className="border-2 border-dashed border-ink bg-cream-dark p-8 text-center">
      <h3>{title}</h3>
      {description && <p className="mx-auto mt-2 max-w-prose">{description}</p>}
      {actionLabel && actionHref && (
        <Button href={actionHref} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
