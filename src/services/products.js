import { api } from '../lib/api';

/**
 * Product endpoints. Components call these functions, never axios directly,
 * so switching from dummyjson to Laravel means editing this file only.
 *
 * normalizeProduct() turns whatever the backend returns into one shape the UI uses.
 * When the Laravel API is ready, adjust the field names here (e.g. data.name -> title).
 */
export function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title ?? raw.name ?? '');
  const thumbnail = raw.thumbnail ?? raw.image ?? '';
  return {
    ...raw, // keep extra fields the backend sends (reviews, discountPercentage, ...)
    id: raw.id,
    title,
    name: title,
    description: String(raw.description ?? ''),
    price: Number(raw.price) || 0,
    oldPrice: raw.old_price != null ? Number(raw.old_price) : null,
    rating: Number(raw.rating) || 0,
    category: raw.category ?? '',
    brand: raw.brand ?? '',
    thumbnail,
    image: thumbnail,
    images: Array.isArray(raw.images) ? raw.images : [],
    stock: raw.stock ?? null,
  };
}

// Laravel usually wraps lists in { data: [...] }; dummyjson uses { products: [...] }
function pickList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.products)) return data.products;
  return [];
}

export async function getProducts({ signal, params } = {}) {
  const { data } = await api.get('/products', { signal, params });
  return pickList(data).map(normalizeProduct).filter(Boolean);
}

export async function getProduct(id, { signal } = {}) {
  const { data } = await api.get(`/products/${encodeURIComponent(id)}`, { signal });
  return normalizeProduct(data?.data ?? data);
}
