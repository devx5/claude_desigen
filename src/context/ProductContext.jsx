import { useState, useEffect } from 'react';
import { getProducts } from '../services/products';
import { isCancelled } from '../lib/api';
import { ProductsContext } from './productsContextValue';

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    getProducts({ signal: controller.signal })
      .then(setProducts)
      .catch((err) => {
        if (isCancelled(err)) return;
        setProducts([]);
        setError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <ProductsContext.Provider value={{ products, loading, error }}>
      {children}
    </ProductsContext.Provider>
  );
}
