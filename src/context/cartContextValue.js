import { createContext, useContext } from 'react';

// Kept apart from the provider so React Fast Refresh works (a file should export only components)
export const CartContext = createContext(null);

/** const { items, count, subtotal, addItem, ... } = useCart(); */
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}

// Shipping rules shown in the cart. The backend recalculates them on checkout.
export const FREE_SHIPPING_THRESHOLD = 5000;
export const SHIPPING_FEE = 20;
export const MAX_QTY = 99;

/** Turns an API product (dummyjson now, Laravel later) into a cart item */
export function cartItemFromProduct(product) {
  return {
    key: `p-${product.id}`,
    productId: product.id,
    title: product.title,
    brand: product.brand,
    image: product.thumbnail || product.image || product.images?.[0] || '',
    price: product.price,
  };
}
