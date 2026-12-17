'use client';

import { useId } from 'react';
import { Search } from 'lucide-react';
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
}

/** Search and dropdown filters above a table. Controlled: the page owns the values. */
export function FilterBar({ searchLabel, search, onSearch, filters = [], onFilter, onClear }: Props) {
  const id = useId();
  const active = search !== '' || filters.some((f) => f.value !== f.options[0]?.value);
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
      {filters.map((f) => (
        <SelectField key={f.id} label={f.label} value={f.value} options={f.options} onChange={(e) => onFilter?.(f.id, e.target.value)} className="grow basis-40 sm:max-w-56" />
      ))}
      <AdminButton variant="quiet" disabled={!active} onClick={onClear}>
        Clear filters
      </AdminButton>
    </div>
  );
}
