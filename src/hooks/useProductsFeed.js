import { useCallback, useEffect, useRef, useState } from 'react';
import { getProductsPage, PAGED_CATALOG_READY } from '../services/products';
import { isCancelled } from '../lib/api';

/**
 * Products page, loaded a page at a time (used only when PAGED_CATALOG_READY is true).
 *
 * - Filters change: the old request is cancelled and page 1 of the new filters is loaded.
 * - loadMore(): the next page, called when the visitor scrolls near the end (or presses "عرض المزيد").
 * - Two loadMore calls at once never send two requests.
 */
// Pages already loaded, per filters, for this visit. Opening a product and pressing Back shows
// the same products again (all loaded pages) instead of starting over from page 1.
const FEED_KEEP_MS = 5 * 60 * 1000;
const feedMemory = new Map(); // filtersKey -> { state, savedAt }

export function useProductsFeed(filters) {
  const filtersKey = JSON.stringify(filters);
  const [state, setState] = useState(() => {
    const kept = feedMemory.get(filtersKey);
    if (kept && Date.now() - kept.savedAt < FEED_KEEP_MS) return { ...kept.state, loading: false, error: null };
    return { items: [], page: 0, hasMore: false, total: 0, facets: null, loading: PAGED_CATALOG_READY, error: null };
  });
  const controllerRef = useRef(null);
  const busyRef = useRef(false);

  // Remember what is loaded (only finished pages)
  useEffect(() => {
    if (!PAGED_CATALOG_READY || state.loading || state.page === 0) return;
    feedMemory.set(filtersKey, { state, savedAt: Date.now() });
    if (feedMemory.size > 20) feedMemory.delete(feedMemory.keys().next().value);
  }, [filtersKey, state]);

  const load = useCallback(
    async (page) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      busyRef.current = true;
      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await getProductsPage({ filters: JSON.parse(filtersKey), page, signal: controller.signal });
        if (controller.signal.aborted) return;
        setState((s) => ({
          items: page === 1 ? res.items : [...s.items, ...res.items.filter((p) => !s.items.some((x) => x.id === p.id))],
          page: res.page,
          hasMore: res.hasMore,
          total: res.total,
          facets: page === 1 ? res.facets : s.facets,
          loading: false,
          error: null,
        }));
      } catch (err) {
        if (isCancelled(err) || controller.signal.aborted) return;
        setState((s) => ({ ...s, loading: false, error: err }));
      } finally {
        if (controllerRef.current === controller) busyRef.current = false;
      }
    },
    [filtersKey]
  );

  // New filters: start again from page 1
  useEffect(() => {
    if (!PAGED_CATALOG_READY) return undefined;
    const kept = feedMemory.get(filtersKey);
    if (kept && Date.now() - kept.savedAt < FEED_KEEP_MS && kept.state.page > 0) return undefined; // already on screen
    load(1);
    return () => controllerRef.current?.abort();
  }, [load, filtersKey]);

  const loadMore = useCallback(() => {
    if (!PAGED_CATALOG_READY || busyRef.current || !state.hasMore) return;
    load(state.page + 1);
  }, [load, state.hasMore, state.page]);

  return { ...state, loadMore };
}
