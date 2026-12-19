import { api } from '../lib/api';
import { normalizeProduct } from './products';
import { SAMPLE_OFFERS } from './offers.sample';

/**
 * Offers (home "offers" section + /offers page). Components call getOffers() only,
 * so connecting Laravel = set OFFERS_ENDPOINT_READY to true and delete offers.sample.js.
 *
 * Backend contract (Laravel, /api/v1):
 *
 * GET /offers?limit=48
 *   Products on offer now: active, in stock, compare_at_price > price, and (offer_ends_at is null
 *   or offer_ends_at > now). Biggest discount first. Staff set the prices and the end date in the
 *   dashboard; the browser never works out a price or a discount.
 *   -> { data: [OfferProduct] }
 *   Cache: Cache::remember('offers', 300) on the server + `Cache-Control: public, max-age=60`,
 *   cleared when staff change a price. Public, no auth. Throttle 120/min per IP.
 *
 * OfferProduct = the GET /products item shape (see services/products.js) +
 *   compare_at_price_cents  // required here: the price before the discount
 *   offer_ends_at           // ISO date or null (no end date)
 */
export const OFFERS_ENDPOINT_READY = false;

const MAX_LIMIT = 48;

function toOffer(raw) {
  const product = normalizeProduct(raw);
  if (!product || !product.onSale) return null; // a product without a real discount is not an offer
  return { ...product, offerEndsAt: raw.offer_ends_at || null };
}

function sortAndLimit(list, limit) {
  return list
    .map(toOffer)
    .filter(Boolean)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, limit);
}

/** Products on offer, biggest discount first */
export async function getOffers({ signal, limit = 24 } = {}) {
  const safeLimit = Math.min(Math.max(1, Number(limit) || 24), MAX_LIMIT);
  if (!OFFERS_ENDPOINT_READY) return sortAndLimit(SAMPLE_OFFERS, safeLimit);

  const { data } = await api.get('/v1/offers', { signal, params: { limit: safeLimit } });
  const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
  return sortAndLimit(list, safeLimit);
}
