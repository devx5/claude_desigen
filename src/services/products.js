import { api } from '../lib/api';

/**
 * Product endpoints. Components call these functions, never axios directly,
 * so switching from dummyjson to Laravel means editing this file only.
 *
 * normalizeProduct() turns whatever the backend returns into one shape the UI uses.
 * When the Laravel API is ready, adjust the field names here (e.g. data.name -> title).
 */
// dummyjson category -> our category slug. Delete when the Laravel API is connected.
const DUMMY_CATEGORY_ALIASES = { beauty: 'makeup', 'skin-care': 'skincare' };

/**
 * Expected Laravel product shape (GET /api/v1/products):
 * { id, name, slug, description, main_image_url, skin_type, is_featured, created_at,
 *   category: { slug, name, parent: { slug, name } | null },
 *   price_cents,            // cheapest active variant
 *   compare_at_price_cents, // null when there is no discount
 *   in_stock,               // sum(available_qty - reserved_qty) > 0, computed by the server
 *   rating }                // average, when reviews exist
 */
export function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title ?? raw.name ?? '');
  const thumbnail = raw.thumbnail ?? raw.main_image_url ?? raw.image ?? '';

  const price = raw.price_cents != null ? Number(raw.price_cents) / 100 : Number(raw.price) || 0;
  let compareAt = null;
  if (raw.compare_at_price_cents != null) compareAt = Number(raw.compare_at_price_cents) / 100;
  else if (raw.old_price != null) compareAt = Number(raw.old_price);
  else if (Number(raw.discountPercentage) > 0) compareAt = Math.round((price / (1 - Number(raw.discountPercentage) / 100)) * 100) / 100;
  const onSale = compareAt != null && compareAt > price;

  const cat = raw.category;
  const rawSlug = typeof cat === 'object' && cat ? cat.slug : cat;
  const categorySlug = DUMMY_CATEGORY_ALIASES[rawSlug] || String(rawSlug || '');
  const parent = typeof cat === 'object' && cat?.parent ? cat.parent : null;

  let inStock = null; // unknown
  if (raw.in_stock != null) inStock = Boolean(raw.in_stock);
  else if (raw.stock != null) inStock = Number(raw.stock) > 0;

  return {
    ...raw, // keep extra fields the backend sends (reviews, discountPercentage, ...)
    id: raw.id,
    title,
    name: title,
    description: String(raw.description ?? ''),
    price,
    oldPrice: onSale ? compareAt : null,
    rating: Number(raw.rating) || 0,
    category: categorySlug,
    categorySlug,
    categoryName: typeof cat === 'object' && cat ? String(cat.name || '') : '',
    parentCategorySlug: parent?.slug || '',
    parentCategoryName: parent?.name || '',
    skinType: raw.skin_type || '',
    isFeatured: Boolean(raw.is_featured),
    onSale,
    discountPercent: onSale ? Math.round((1 - price / compareAt) * 100) : 0,
    inStock,
    createdAt: raw.created_at || '',
    brand: typeof raw.brand === 'object' && raw.brand ? String(raw.brand.name || '') : String(raw.brand ?? ''),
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

/**
 * Home page "best sellers". The ranking belongs to the backend (real sales), never the browser.
 * Laravel: GET /api/v1/products?sort=best_selling&limit=8  (dummyjson ignores sort for now)
 */
export async function getBestSellers({ signal, limit = 8 } = {}) {
  return getProducts({ signal, params: { sort: 'best_selling', limit } });
}
