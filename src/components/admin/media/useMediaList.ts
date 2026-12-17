'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { adminErrorMessage } from '@/lib/api/adminError';
import { listMedia, type MediaQuery } from '@/lib/api/media';
import type { MediaPage } from '@/types/admin';

const SEARCH_DELAY_MS = 300;

/** Search, filters, paging and loading for a list of media. Earlier results stay up while new ones load. */
export function useMediaList(defaults: Pick<MediaQuery, 'kind' | 'pageSize'>) {
  const [initial] = useState<MediaQuery>({ search: '', visibility: '', sort: 'newest', page: 1, ...defaults });
  const [query, setQuery] = useState(initial);
  const [search, setSearch] = useState('');
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ key: string; data: MediaPage | null; error: string | null }>({ key: '', data: null, error: null });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const key = `${version}:${JSON.stringify(query)}`;

  useEffect(() => {
    const controller = new AbortController();
    listMedia(query, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(data.total / data.page_size));
        // The last item on a page was deleted.
        if (query.page > lastPage) setQuery((q) => ({ ...q, page: lastPage }));
        else setResult({ key, data, error: null });
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setResult({ key, data: null, error: adminErrorMessage(e, 'The CMS server did not respond as expected.') });
      });
    return () => controller.abort();
  }, [key, query]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const change = useCallback((changes: Partial<MediaQuery>) => setQuery((q) => ({ ...q, page: 1, ...changes })), []);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return {
    query,
    search,
    data: result.data,
    error: result.error,
    loading: result.key !== key,
    filtered: query.search !== '' || query.visibility !== initial.visibility || query.kind !== initial.kind,
    change,
    reload,
    onSearch: (value: string) => {
      setSearch(value);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => change({ search: value.trim() }), SEARCH_DELAY_MS);
    },
    clear: () => {
      clearTimeout(timer.current);
      setSearch('');
      setQuery(initial);
    },
  };
}

export type MediaListState = ReturnType<typeof useMediaList>;
