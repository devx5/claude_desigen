import { api } from '../lib/api';

/**
 * A customer's own star rating for a product (the stars on the product cards).
 *
 * Where it belongs: the database, never the browser alone.
 *   Table product_ratings: user_id, product_id, stars (1-5), order_id (set when she bought it = verified),
 *   timestamps, unique(user_id, product_id) so each customer counts once and can change her mind.
 *   The product's average and count are recalculated by the server and kept on products
 *   (rating_avg, rating_count) so listing pages read them without extra queries.
 *   The browser never sends an average, only her own 1-5.
 *
 *   PUT /api/v1/products/{id}/rating  { stars }   auth:sanctum + throttle
 *     -> { data: { stars, rating_avg, rating_count } }
 *   GET /api/v1/me/ratings?ids=1,2,3              -> { data: { "1": 4, "3": 5 } }
 *
 * Until then: her choice is kept on this device so it stays after a refresh.
 * It doesn't change the product's average (only the server can do that).
 */
export const RATINGS_ENDPOINT_READY = false;

const KEY = 'mk_my_ratings_v1';
const MAX_SAVED = 500;
const listeners = new Set();

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

let ratings = read();

function save() {
  try {
    const entries = Object.entries(ratings);
    if (entries.length > MAX_SAVED) ratings = Object.fromEntries(entries.slice(-MAX_SAVED));
    localStorage.setItem(KEY, JSON.stringify(ratings));
  } catch {
    /* storage blocked: kept for this visit only */
  }
  listeners.forEach((fn) => fn());
}

// Another tab rated something: show it here too
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    ratings = read();
    listeners.forEach((fn) => fn());
  });
}

export function subscribeRatings(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const getMyRatings = () => ratings;

/** Her saved stars for a product, 0 when none */
export function myRatingFor(productId) {
  const v = Number(ratings[String(productId)]);
  return v >= 1 && v <= 5 ? v : 0;
}

/**
 * Saves her rating. Returns { ok: true } or { ok: false, needLogin: true } when the server wants a signed-in customer.
 * Throws on other server errors.
 */
export async function rateProduct(productId, stars, { signedIn = false } = {}) {
  const id = String(productId ?? '').trim();
  const value = Math.round(Number(stars));
  if (!/^[\w-]{1,64}$/.test(id) || value < 1 || value > 5) return { ok: false };

  if (RATINGS_ENDPOINT_READY) {
    if (!signedIn) return { ok: false, needLogin: true };
    await api.put(`/v1/products/${encodeURIComponent(id)}/rating`, { stars: value });
  }

  ratings = { ...ratings, [id]: value };
  save();
  return { ok: true };
}
