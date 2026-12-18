import { createContext, useContext } from 'react';

// Kept apart from the provider so React Fast Refresh works
export const WishlistContext = createContext(null);

/** const { items, count, has, toggle, remove, clear } = useWishlist(); */
export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside <WishlistProvider>');
  return ctx;
}
