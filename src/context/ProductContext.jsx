import { useState, useEffect } from 'react';
import { getProducts, PAGED_CATALOG_READY } from '../services/products';
import { isCancelled } from '../lib/api';
import { readCache, writeCache } from '../lib/browserCache';
import { ProductsContext } from './productsContextValue';

// The product list is saved in the visitor's browser ("stale-while-revalidate", like big stores):
//  - saved copy younger than 5 minutes: shown at once, no request at all
//  - older (up to a day): shown at once, and quietly refreshed from the server in the background
//  - none: load it, with the skeleton
// So a refresh or a second visit never starts from an empty page, and most visits cost no request.
// Prices shown here are for display only; the order total is always worked out by the server.
const CACHE_KEY = 'products:list';
const FRESH_MS = 5 * 60 * 1000;

export function ProductsProvider({ children }) {
  const [saved] = useState(() => (PAGED_CATALOG_READY ? null : readCache(CACHE_KEY, { maxAge: FRESH_MS })));
  const [products, setProducts] = useState(() => (Array.isArray(saved?.value) ? saved.value : []));
  // With the paged catalog on, each page loads only what it shows: no full list for every visitor
  const [loading, setLoading] = useState(!PAGED_CATALOG_READY && !saved);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (PAGED_CATALOG_READY || saved?.fresh) return undefined;
    const controller = new AbortController();

    getProducts({ signal: controller.signal })
      .then((list) => {
        setProducts(list);
        writeCache(CACHE_KEY, list);
      })
      .catch((err) => {
        if (isCancelled(err)) return;
        // A saved copy on screen stays; only with nothing to show is it an error
        if (!saved) {
          setProducts([]);
          setError(err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [saved]);

  return (
    <ProductsContext.Provider value={{ products, loading, error }}>
      {children}
    </ProductsContext.Provider>
  );
}
