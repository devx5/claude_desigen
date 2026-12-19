import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartContext, MAX_QTY } from './cartContextValue';
import { track, toAnalyticsItem } from '../lib/analytics';

/**
 * Shopping cart for the whole site, saved in localStorage so it survives a refresh
 * and stays in sync between open tabs.
 *
 * Security: everything here lives in the browser and can be edited by the visitor.
 * Prices and totals are for DISPLAY only. On checkout, send only { productId, quantity }
 * and let the backend read the real prices from the database and calculate the total.
 */
const STORAGE_KEY = 'mk_cart_v1';
const MAX_LINES = 50;

const clampQty = (q) => Math.max(1, Math.min(MAX_QTY, Math.floor(Number(q) || 1)));

/** Parses "250 ج.م" or 250 into 250 */
function toPrice(value) {
  if (typeof value === 'number') return Math.max(0, value);
  const n = parseFloat(String(value ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

/** Keeps only the fields the cart needs, and cleans them */
function toLine(raw, quantity = 1) {
  if (!raw || raw.key == null) return null;
  return {
    key: String(raw.key).slice(0, 80),
    productId: raw.productId ?? null,
    variantId: raw.variantId ?? null,
    variantLabel: String(raw.variantLabel ?? '').slice(0, 80),
    title: String(raw.title ?? 'منتج').slice(0, 160),
    brand: String(raw.brand ?? '').slice(0, 60),
    image: typeof raw.image === 'string' ? raw.image.slice(0, 500) : '',
    price: toPrice(raw.price),
    quantity: clampQty(quantity),
  };
}

function loadCart() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((line) => toLine(line, line?.quantity))
      .filter(Boolean)
      .slice(0, MAX_LINES);
  } catch {
    return []; // broken or edited data: start with an empty cart
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);

  // Save on every change
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage full or blocked (private mode): the cart still works for this visit */
    }
  }, [items]);

  // Another tab changed the cart: load it
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setItems(loadCart());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  /**
   * addItem({ key, productId, title, brand, image, price }, quantity)
   * key must be unique per product source (e.g. "p-5" for API products, "bs-1" for best sellers).
   */
  const addItem = useCallback((product, quantity = 1) => {
    const line = toLine(product, quantity);
    if (!line) return;
    track('add_to_cart', { items: [toAnalyticsItem(line, line.quantity)] });
    setItems((prev) => {
      const existing = prev.find((i) => i.key === line.key);
      if (existing) {
        return prev.map((i) =>
          i.key === line.key ? { ...i, quantity: clampQty(i.quantity + line.quantity) } : i
        );
      }
      if (prev.length >= MAX_LINES) return prev;
      return [...prev, line];
    });
  }, []);

  const setQuantity = useCallback((key, quantity) => {
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: clampQty(quantity) } : i)));
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return { items, count, subtotal, addItem, setQuantity, removeItem, clearCart };
  }, [items, addItem, setQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

