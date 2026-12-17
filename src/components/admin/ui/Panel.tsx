import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface Props {
  title: string;
  description?: string;
  /** Buttons or links beside the title. */
  actions?: ReactNode;
  /** Set to false when the content, such as a table, should touch the edges. */
  padded?: boolean;
  className?: string;
  children: ReactNode;
}

/** White sheet with an ink outline: the container for every block of CMS content. */
export function Panel({ title, description, actions, padded = true, className, children }: Props) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={cn('@container min-w-0 border-2 border-ink bg-white', className)}>
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b-2 border-ink px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <h2 id={id} className="text-[1.375rem] leading-tight font-bold normal-case not-italic">
            {title}
          </h2>
          {description && <p className="text-base text-ink/70">{description}</p>}
        </div>
        {actions}
      </header>
      <div className={cn(padded && 'p-4 sm:p-5')}>{children}</div>
    </section>
  );
}
