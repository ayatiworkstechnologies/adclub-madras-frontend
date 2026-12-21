'use client';

import { useEffect, useRef, useState } from 'react';
import { adminErrorMessage } from '@/lib/api/adminError';

interface Loaded<Page> {
  key: string;
  data: Page | null;
  error: string | null;
}

/**
 * A searchable list that is read one page at a time. While the next result loads, the last one
 * stays. `load` must not change between renders.
 */
export function usePagedList<Query extends { page: number; search: string }, Page extends { total: number; page_size: number }>(
  load: (query: Query, signal: AbortSignal) => Promise<Page>,
  everything: Query,
) {
  const [query, setQuery] = useState(everything);
  // What is typed; the query follows after a short pause.
  const [search, setSearch] = useState(everything.search);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Loaded<Page>>({ key: '', data: null, error: null });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const key = `${version}:${JSON.stringify(query)}`;

  useEffect(() => {
    const controller = new AbortController();
    load(query, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(data.total / data.page_size));
        if (query.page > lastPage) setQuery((q) => ({ ...q, page: lastPage }));
        else setResult({ key, data, error: null });
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setResult({ key, data: null, error: adminErrorMessage(e, 'The CMS server did not respond as expected.') });
      });
    return () => controller.abort();
  }, [key, query, load]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    query,
    search,
    data: result.data,
    error: result.key === key ? result.error : null,
    loading: result.key !== key,
    filtered: Object.entries(query).some(([name, value]) => name !== 'page' && value !== ''),
    type: (value: string) => {
      setSearch(value);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setQuery((q) => ({ ...q, search: value.trim(), page: 1 })), 300);
    },
    filter: (id: string, value: string) => setQuery((q) => ({ ...q, [id]: value, page: 1 })),
    turn: (page: number) => setQuery((q) => ({ ...q, page })),
    clear: () => {
      clearTimeout(timer.current);
      setSearch('');
      setQuery(everything);
    },
    reload: () => setVersion((v) => v + 1),
  };
}
