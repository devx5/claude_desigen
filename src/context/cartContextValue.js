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

/** The words shown for a chosen shade/size, e.g. "Nude · 30 مل" */
export const variantLabel = (v) => (v ? [v.color, v.size].filter(Boolean).join(' · ') : '');

/**
 * Turns an API product (dummyjson now, Laravel later) into a cart item.
 * variant: the chosen shade/size, when the product has choices. Each choice is its own cart line.
 */
export function cartItemFromProduct(product, variant = null) {
  return {
    key: variant ? `p-${product.id}-v-${variant.id}` : `p-${product.id}`,
    productId: product.id,
    variantId: variant ? variant.id : null,
    variantLabel: variantLabel(variant),
    title: product.title,
    brand: product.brand,
    image: variant?.image || product.thumbnail || product.image || product.images?.[0] || '',
    price: variant?.price ?? product.price,
  };
}
