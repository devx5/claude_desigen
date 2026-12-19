import { api } from '../lib/api';
import { readCache, writeCache } from '../lib/browserCache';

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
 *
 * The product page (GET /api/v1/products/{id}) also sends:
 *   variants: [{ id, size?, color?, color_hex?, price_cents, compare_at_price_cents?, in_stock, image_url? }]
 *             one row per sellable choice (e.g. shade "Nude" in "30 مل"). Empty or missing = no choices.
 *   reviews:  [{ id, rating, comment, author_name, created_at }]   latest approved only, never emails
 *   reviews_count, rating_breakdown: { "5": n, "4": n, "3": n, "2": n, "1": n }
 *   sku?, size?, how_to_use?, ingredients?
 */

const HEX_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const toMoney = (cents, plain) => (cents != null ? Number(cents) / 100 : plain != null && plain !== '' ? Number(plain) : null);

/** Sellable choices (shade / size). The server owns their price and stock. */
function normalizeVariants(list) {
  return (Array.isArray(list) ? list : [])
    .map((v) => {
      if (!v || typeof v !== 'object' || v.id == null) return null;
      const size = String(v.size ?? '').trim().slice(0, 40);
      const color = String(v.color ?? v.shade ?? '').trim().slice(0, 40);
      if (!size && !color) return null;
      const price = toMoney(v.price_cents, v.price);
      const inStock = v.in_stock != null ? Boolean(v.in_stock) : v.stock != null ? Number(v.stock) > 0 : true;
      return {
        id: v.id,
        size,
        color,
        colorHex: HEX_RE.test(String(v.color_hex ?? '')) ? v.color_hex : '',
        price: Number.isFinite(price) ? price : null,
        oldPrice: toMoney(v.compare_at_price_cents, v.old_price),
        inStock,
        image: String(v.image_url ?? v.image ?? ''),
      };
    })
    .filter(Boolean)
    .slice(0, 60);
}

/** Customer reviews shown on the product page. Emails and other personal data are dropped here. */
export function normalizeProductReviews(list) {
  return (Array.isArray(list) ? list : [])
    .map((r, i) => {
      if (!r || typeof r !== 'object') return null;
      const rating = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 0)));
      const comment = String(r.comment ?? r.body ?? '').trim().slice(0, 2000);
      if (!comment && !r.rating) return null;
      return {
        id: r.id ?? `r${i}`,
        rating,
        comment,
        name: String(r.author_name ?? r.reviewerName ?? r.name ?? 'عميلة').trim().slice(0, 60) || 'عميلة',
        date: String(r.created_at ?? r.date ?? ''),
      };
    })
    .filter(Boolean);
}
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
    variants: normalizeVariants(raw.variants),
    reviews: normalizeProductReviews(raw.reviews),
    reviewsCount: Number(raw.reviews_count) || (Array.isArray(raw.reviews) ? raw.reviews.length : 0),
    ratingBreakdown: raw.rating_breakdown && typeof raw.rating_breakdown === 'object' ? raw.rating_breakdown : null,
    sku: String(raw.sku ?? '').slice(0, 60),
    size: String(raw.size ?? '').slice(0, 60),
    howToUse: String(raw.how_to_use ?? '').slice(0, 3000),
    ingredients: String(raw.ingredients ?? '').slice(0, 3000),
    // true = came from a list (card fields only). The product page must still load the full details.
    isPartial: false,
  };
}

// Laravel usually wraps lists in { data: [...] }; dummyjson uses { products: [...] }
function pickList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.products)) return data.products;
  return [];
}

// List items are card data only: never the final word on price, stock or description
const asPartial = (p) => (p ? { ...p, isPartial: true } : null);

export async function getProducts({ signal, params } = {}) {
  const { data } = await api.get('/products', { signal, params });
  return pickList(data).map(normalizeProduct).map(asPartial).filter(Boolean);
}

/**
 * Full product details, kept in memory for 5 minutes per visit.
 * Opening the same product again in that time costs no request;
 * after it, the page shows the saved copy at once and refreshes it in the background.
 */
const DETAIL_TTL_MS = 5 * 60 * 1000;
const MAX_CACHED = 50;
const detailCache = new Map(); // id -> { product, savedAt }

/** The saved full product, or null. fresh = younger than 5 minutes. */
export function peekProduct(id) {
  const key = String(id);
  let hit = detailCache.get(key);
  // After a refresh the memory is empty: use the copy saved for this tab (session only)
  if (!hit) {
    const saved = readCache(`product:${key}`, { storage: 'session', maxAge: DETAIL_TTL_MS, keepFor: 60 * 60 * 1000 });
    if (saved?.value) {
      hit = { product: saved.value, savedAt: saved.savedAt };
      detailCache.set(key, hit);
    }
  }
  if (!hit) return null;
  return { product: hit.product, fresh: Date.now() - hit.savedAt < DETAIL_TTL_MS };
}

export async function getProduct(id, { signal } = {}) {
  const { data } = await api.get(`/products/${encodeURIComponent(id)}`, { signal });
  const product = normalizeProduct(data?.data ?? data);
  if (product) {
    const key = String(id);
    detailCache.delete(key); // re-insert so the newest stays last
    detailCache.set(key, { product, savedAt: Date.now() });
    writeCache(`product:${key}`, product, { storage: 'session' });
    if (detailCache.size > MAX_CACHED) detailCache.delete(detailCache.keys().next().value);
  }
  return product;
}

/* ------------------------------------------------------------------------------------------------
 * Paged catalog (load more on scroll). SWITCHED OFF until the Laravel endpoints exist.
 *
 * While false: the site works exactly as before (one list request, filters and search in the browser).
 * Turn it on only when the backend has all of these:
 *
 *   GET /api/v1/products?page=1&per_page=24&q=&category=&min_price=&max_price=&skin_type=&brand=
 *                        &rating=&on_sale=1&in_stock=1&featured=1&sort=
 *     -> { data: [card fields only],
 *          meta: { current_page, last_page, total },
 *          facets: { categories, skinTypes, brands, ratings, toggles, priceBounds } }  // counts for the filters
 *   GET /api/v1/products?q=serum&per_page=8      navbar search (same endpoint)
 *   GET /api/v1/products?ids=3,7,12              wishlist: several products in one request
 *
 * Backend side (needs approval there): cache list responses for a short time, index the filtered columns,
 * and put a rate limit on these routes.
 * --------------------------------------------------------------------------------------------- */
export const PAGED_CATALOG_READY = false;
export const PAGE_SIZE = 24;

const pageCache = new Map(); // query string -> { result, savedAt }
const PAGE_TTL_MS = 60 * 1000;

/** filters (from useProductFilters) -> query params, same names as the URL */
function filtersToApiParams(f = {}) {
  const p = {};
  if (f.q?.trim()) p.q = f.q.trim().slice(0, 100);
  if (f.category) p.category = f.category;
  if (f.minPrice != null) p.min_price = f.minPrice;
  if (f.maxPrice != null) p.max_price = f.maxPrice;
  if (f.skinTypes?.length) p.skin_type = f.skinTypes.join(',');
  if (f.brands?.length) p.brand = f.brands.join(',');
  if (f.rating) p.rating = f.rating;
  if (f.onSale) p.on_sale = 1;
  if (f.inStock) p.in_stock = 1;
  if (f.featured) p.featured = 1;
  if (f.sort) p.sort = f.sort;
  return p;
}

/**
 * One page of products for the given filters.
 * Same filters + page asked again within a minute = no request.
 * Returns { items, page, hasMore, total, facets }  (facets: null when the server doesn't send them)
 */
export async function getProductsPage({ filters, page = 1, perPage = PAGE_SIZE, signal } = {}) {
  const params = { ...filtersToApiParams(filters), page, per_page: perPage };
  const key = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  const hit = pageCache.get(key);
  if (hit && Date.now() - hit.savedAt < PAGE_TTL_MS) return hit.result;

  const { data } = await api.get('/products', { signal, params });
  const items = pickList(data).map(normalizeProduct).map(asPartial).filter(Boolean);
  const meta = data?.meta || {};
  const lastPage = Number(meta.last_page) || page;
  const result = {
    items,
    page,
    hasMore: page < lastPage,
    total: Number(meta.total) || items.length,
    facets: data?.facets && typeof data.facets === 'object' ? data.facets : null,
  };
  pageCache.set(key, { result, savedAt: Date.now() });
  if (pageCache.size > 100) pageCache.delete(pageCache.keys().next().value);
  return result;
}

/** Navbar search: a few matching products from the server */
/**
 * Search-as-you-type (the navbar box). Thousands of visitors search at once, so the browser
 * asks the server as little as possible:
 *   - from 2 letters, 350 ms after typing stops, and the previous search is cancelled (see NavBar)
 *   - the same words again within 5 minutes: answered from memory, no request
 *   - more letters on a search whose full answer we already have (fewer results than the limit):
 *     narrowed in the browser, no request ("ser" -> "seru")
 *
 * Backend (Laravel), so the server holds up under load:
 *   GET /api/v1/products/search?q=...&limit=8 -> { data: [{ id, name, price, thumbnail, brand }] }
 *   - card fields only, max 8 results
 *   - a FULLTEXT index (MySQL) on name + brand, or Meilisearch/Scout when the catalog grows
 *   - same q answered from the cache (Redis, ~60 s) + Cache-Control: public, max-age=60 for the CDN
 *   - throttle per IP (e.g. 60 requests/minute) so one script can't flood it
 */
const SEARCH_TTL_MS = 5 * 60 * 1000;
const SEARCH_MAX_CACHED = 60;
const searchCache = new Map(); // normalized words -> { items, complete, savedAt }

const normalizeQuery = (q) => String(q || '').trim().toLowerCase().replace(/\s+/g, ' ').slice(0, 100);
const matchesQuery = (p, text) =>
  [p?.title, p?.brand].some((v) => String(v || '').toLowerCase().includes(text));

function rememberSearch(text, entry) {
  searchCache.delete(text);
  searchCache.set(text, { ...entry, savedAt: Date.now() });
  if (searchCache.size > SEARCH_MAX_CACHED) searchCache.delete(searchCache.keys().next().value);
}

export async function searchProducts(q, { signal, limit = 8 } = {}) {
  const text = normalizeQuery(q);
  if (text.length < 2) return [];
  const fresh = (hit) => hit && Date.now() - hit.savedAt < SEARCH_TTL_MS;

  const hit = searchCache.get(text);
  if (fresh(hit)) return hit.items;

  // A shorter search we already have in full holds every result of this one
  for (let n = text.length - 1; n >= 2; n -= 1) {
    const prev = searchCache.get(text.slice(0, n));
    if (fresh(prev) && prev.complete) {
      const items = prev.items.filter((p) => matchesQuery(p, text));
      rememberSearch(text, { items, complete: true });
      return items;
    }
  }

  const { items } = await getProductsPage({ filters: { q: text }, perPage: limit, signal });
  rememberSearch(text, { items, complete: items.length < limit });
  return items;
}

/** Several products in one request (wishlist live prices and stock) */
export async function getProductsByIds(ids, { signal } = {}) {
  const clean = [...new Set((ids || []).map((id) => String(id).trim()).filter((id) => /^[\w-]{1,64}$/.test(id)))].slice(0, 100);
  if (clean.length === 0) return [];
  const { data } = await api.get('/products', { signal, params: { ids: clean.join(','), per_page: clean.length } });
  return pickList(data).map(normalizeProduct).map(asPartial).filter(Boolean);
}

// Offers live in services/offers.js (their own endpoint, GET /api/v1/offers).

/**
 * Home page "best sellers". The ranking belongs to the backend (real sales), never the browser.
 * Laravel: GET /api/v1/products?sort=best_selling&limit=8  (dummyjson ignores sort for now)
 */
export async function getBestSellers({ signal, limit = 8 } = {}) {
  return getProducts({ signal, params: { sort: 'best_selling', limit } });
}

/**
 * "ممكن يعجبك كمان" on the product page.
 * Laravel: GET /api/v1/products/{id}/related?limit=8 -> { data: [card products] }
 *   same category first, then the same brand; in stock only; cached by the server.
 * Until it exists, picks from the list the site already loaded (no extra request).
 */
export const RELATED_ENDPOINT_READY = false;

export async function getRelatedProducts(product, { signal, limit = 8, loaded = [] } = {}) {
  if (!product) return [];
  if (RELATED_ENDPOINT_READY) {
    const { data } = await api.get(`/products/${encodeURIComponent(product.id)}/related`, { signal, params: { limit } });
    return pickList(data).map(normalizeProduct).map(asPartial).filter(Boolean).slice(0, limit);
  }
  const others = (Array.isArray(loaded) ? loaded : []).filter((p) => p && String(p.id) !== String(product.id) && p.inStock !== false);
  const score = (p) => (p.category === product.category ? 2 : 0) + (product.brand && p.brand === product.brand ? 1 : 0);
  return others
    .map((p, i) => ({ p, s: score(p), i }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || (Number(b.p.rating) || 0) - (Number(a.p.rating) || 0) || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.p);
}
