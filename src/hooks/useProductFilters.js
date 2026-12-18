import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { parseFilters, filtersToParams } from '../lib/productFilters';

/**
 * Filters live in the URL (?category=skincare&min_price=100...), so a refresh keeps them,
 * the back button undoes the last filter, and a link can be shared or indexed.
 *
 * update(patch)                     -> new history entry (clicks)
 * update(patch, { replace: true })  -> replaces the current one (typing)
 */
export function useProductFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const update = useCallback(
    (patch, { replace = false } = {}) => {
      setSearchParams(
        (prev) => {
          const current = parseFilters(prev);
          const next = { ...current, ...(typeof patch === 'function' ? patch(current) : patch) };
          return filtersToParams(next);
        },
        { replace, preventScrollReset: true }
      );
    },
    [setSearchParams]
  );

  const reset = useCallback(() => {
    // keep the sort, clear the filters
    setSearchParams((prev) => filtersToParams({ ...parseFilters(new URLSearchParams()), sort: parseFilters(prev).sort }), {
      preventScrollReset: true,
    });
  }, [setSearchParams]);

  return { filters, update, reset };
}
