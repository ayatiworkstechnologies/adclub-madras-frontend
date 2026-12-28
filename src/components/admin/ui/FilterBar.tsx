'use client';

import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { AdminButton } from './Button';
import { SelectField, type SelectOption } from './Field';

export interface Filter {
  id: string;
  label: string;
  value: string;
  /** The first option is the neutral one, e.g. "All statuses". */
  options: SelectOption[];
}

interface Props {
  searchLabel: string;
  search: string;
  onSearch: (value: string) => void;
  filters?: Filter[];
  onFilter?: (id: string, value: string) => void;
  onClear: () => void;
  /** More controls beside the dropdowns, such as dates. They fold away with them on phones. */
  children?: ReactNode;
  /** How many of those controls are set. */
  extraChosen?: number;
}

/**
 * Search and dropdown filters above a table. Controlled: the page owns the values.
 * On phones the dropdowns fold behind a Filters button, so the list starts on the first screen.
 */
export function FilterBar({ searchLabel, search, onSearch, filters = [], onFilter, onClear, children, extraChosen = 0 }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const chosen = filters.filter((f) => f.value !== f.options[0]?.value).length + extraChosen;
  const active = search !== '' || chosen > 0;
  return (
    <div role="search" className="flex flex-wrap items-end gap-3 border-b-2 border-ink p-4 sm:px-5">
      <div className="min-w-0 grow basis-64">
        <label htmlFor={id} className="mb-1 block font-semibold">
          {searchLabel}
        </label>
        <div className="relative">
          <Search aria-hidden size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input id={id} type="search" value={search} onChange={(e) => onSearch(e.target.value)} className="h-11 w-full border-2 border-ink bg-white pr-3 pl-10 text-body" />
        </div>
      </div>
      {(filters.length > 0 || children) && (
        <AdminButton variant="secondary" aria-expanded={open} aria-controls={`${id}-filters`} onClick={() => setOpen(!open)} className="sm:hidden">
          {chosen > 0 ? `Filters (${chosen})` : 'Filters'}
          <ChevronDown aria-hidden size={18} className={cn('transition-transform', open && 'rotate-180')} />
        </AdminButton>
      )}
      <div id={`${id}-filters`} className={cn('w-full flex-col gap-3 sm:contents', open ? 'flex' : 'max-sm:hidden')}>
        {filters.map((f) => (
          <SelectField key={f.id} label={f.label} value={f.value} options={f.options} onChange={(e) => onFilter?.(f.id, e.target.value)} className="sm:max-w-56 sm:grow sm:basis-40" />
        ))}
        {children}
      </div>
      <AdminButton variant="quiet" disabled={!active} onClick={onClear}>
        Clear filters
      </AdminButton>
    </div>
  );
}
