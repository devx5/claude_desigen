import { useEffect, useState } from 'react';
import { getOffers } from '../services/offers';
import { isCancelled } from '../lib/api';

// The last answer per limit, kept for the visit: going back to a page with offers shows them at once
const memory = new Map();

/**
 * const { items, loading } = useOffers(3, inView)
 * Asks services/offers for the offers (sample data until the API is ready), only when `enabled`.
 */
export function useOffers(limit = 24, enabled = true) {
  const [state, setState] = useState(() => {
    const kept = memory.get(limit);
    return kept ? { items: kept, loading: false } : { items: [], loading: true };
  });

  useEffect(() => {
    if (!enabled) return undefined;
    const controller = new AbortController();
    getOffers({ signal: controller.signal, limit })
      .then((items) => {
        memory.set(limit, items);
        setState({ items, loading: false });
      })
      .catch((err) => {
        if (!isCancelled(err)) setState((prev) => ({ items: prev.items, loading: false }));
      });
    return () => controller.abort();
  }, [limit, enabled]);

  return state;
}
