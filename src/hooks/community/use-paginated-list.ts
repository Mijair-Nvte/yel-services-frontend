"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Paginated } from "@/services/community/community.service";

/**
 * Lista con "Cargar más". Se reinicia cuando cambia fetchPage (por eso debe venir de useCallback)
 * e ignora las respuestas que llegan tarde de una búsqueda anterior.
 */
export function usePaginatedList<T>(
  fetchPage: (page: number) => Promise<Paginated<T>>,
  getKey: (item: T) => string | number,
) {
  const [items, setItems] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const request = useRef(0);

  const load = useCallback(
    async (nextPage: number) => {
      const current = ++request.current;
      setIsLoading(true);
      setHasError(false);

      try {
        const { data, meta } = await fetchPage(nextPage);
        if (current !== request.current) return;

        setItems((previous) => {
          if (nextPage === 1) return data;
          // Si entró algo nuevo, la página siguiente puede repetir elementos
          const known = new Set(previous.map(getKey));
          return [...previous, ...data.filter((item) => !known.has(getKey(item)))];
        });
        setTotal(meta.total);
        setPage(meta.current_page);
        setLastPage(meta.last_page);
      } catch {
        if (current === request.current) setHasError(true);
      } finally {
        if (current === request.current) setIsLoading(false);
      }
    },
    [fetchPage, getKey],
  );

  useEffect(() => {
    load(1);
    const counter = request;
    return () => {
      counter.current++;
    };
  }, [load]);

  return {
    items,
    total,
    isLoading,
    hasError,
    hasMore: page > 0 && page < lastPage,
    loadMore: () => load(page + 1),
    reload: () => load(1),
    retry: () => load(page + 1),
    prepend: (item: T) => {
      setItems((previous) => [item, ...previous]);
      setTotal((count) => count + 1);
    },
    append: (item: T) => {
      setItems((previous) => [...previous, item]);
      setTotal((count) => count + 1);
    },
    replace: (item: T) =>
      setItems((previous) =>
        previous.map((existing) =>
          getKey(existing) === getKey(item) ? item : existing,
        ),
      ),
    remove: (item: T) => {
      setItems((previous) =>
        previous.filter((existing) => getKey(existing) !== getKey(item)),
      );
      setTotal((count) => Math.max(0, count - 1));
      // Al faltar uno, las páginas siguientes se recorren: se vuelve a empezar
      if (page < lastPage) load(1);
    },
  };
}
