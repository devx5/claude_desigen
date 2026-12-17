import { createContext } from 'react';

// Kept in its own file so React Fast Refresh works (a file should export only components)
export const ProductsContext = createContext({ products: [], loading: true, error: null });
