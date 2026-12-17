import type { ReactNode } from 'react';

/** Page title row. The only place the CMS uses the brand's italic capitals. */
export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mb-8">
      <div className="min-w-0">
        <h1 className="text-[clamp(2.25rem,1.9rem+1.4vw,3.25rem)] leading-none [overflow-wrap:anywhere]">{title}</h1>
        {description && <div className="mt-2 max-w-[70ch] text-ink/75">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
