import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WishlistContext } from './wishlistContextValue';
import { track, toAnalyticsItem } from '../lib/analytics';

/**
 * Wishlist (المفضلة), saved on this device and synced between open tabs.
 * Items use the same shape as cart items ({ key, productId, title, brand, image, price }),
 * so "move to cart" is just addItem(item).
 *
 * Backend later: a `wishlists` table (user_id, product_id, created_at, unique(user_id, product_id))
 * with GET/POST/DELETE /api/v1/wishlist for signed-in users. On sign-in, send the keys saved here
 * once so the device list merges into the account. Prices here are display only (a snapshot);
 * the wishlist page should show the live price from the API when it is available.
 */
const STORAGE_KEY = 'mk_wishlist_v1';
const MAX_ITEMS = 100;

function toPrice(value) {
  if (typeof value === 'number') return Math.max(0, value);
  const n = parseFloat(String(value ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

function toItem(raw) {
  if (!raw || raw.key == null) return null;
  return {
    key: String(raw.key).slice(0, 80),
    productId: raw.productId ?? null,
    title: String(raw.title ?? 'منتج').slice(0, 160),
    brand: String(raw.brand ?? '').slice(0, 60),
    image: typeof raw.image === 'string' ? raw.image.slice(0, 500) : '',
    price: toPrice(raw.price),
    addedAt: Number(raw.addedAt) || Date.now(),
  };
}

function load() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.map(toItem).filter(Boolean).slice(0, MAX_ITEMS);
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(load);
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage blocked: works for this visit only */
    }
  }, [items]);

  useEffect(() => {
    const onStorage = (e) => e.key === STORAGE_KEY && setItems(load());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const keys = useMemo(() => new Set(items.map((i) => i.key)), [items]);
  const has = useCallback((key) => keys.has(String(key)), [keys]);

  /** Adds the item, or removes it if it is already saved. */
  const toggle = useCallback((raw) => {
    const item = toItem({ ...raw, addedAt: Date.now() });
    if (!item) return;
    if (!itemsRef.current.some((i) => i.key === item.key)) track('add_to_wishlist', { items: [toAnalyticsItem(item, 1)] });
    setItems((prev) => {
      if (prev.some((i) => i.key === item.key)) return prev.filter((i) => i.key !== item.key);
      return [item, ...prev].slice(0, MAX_ITEMS); // newest first
    });
  }, []);

  const remove = useCallback((key) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, count: items.length, has, toggle, remove, clear }),
    [items, has, toggle, remove, clear]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
