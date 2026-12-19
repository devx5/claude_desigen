import { api } from '../lib/api';

/**
 * The numbers on the About page counter.
 *
 * How big stores do it (and the lightest on the server):
 *   - A scheduled job (Laravel scheduler, once a day at night) counts them from the database:
 *       customers   = customers with at least one delivered order
 *       products    = active products in stock
 *       positive    = % of approved reviews with 4 or 5 stars
 *     and saves the result in the cache. Visitors never trigger a count query.
 *   - support_hours is a setting the owner edits in the dashboard (it isn't counted).
 *   - GET /api/v1/stats/public -> { data: { customers, products, positive_percent, support_hours } }
 *     answered from the cache with  Cache-Control: public, max-age=3600
 *     so the CDN serves almost every visitor without reaching Laravel at all.
 *   - Shown rounded down ("+51,000"), never higher than the real count.
 *
 * Until the endpoint exists: the numbers already on the page (STATS_FALLBACK). Replace them with real ones.
 */
export const STATS_ENDPOINT_READY = false;

export const STATS_FALLBACK = {
  customers: 50000,
  products: 1200,
  positive_percent: 99,
  support_hours: '24/7',
};

/** 51234 -> "+51,000"   1204 -> "+1,200"   (rounded down, so it's never more than the truth) */
export function formatCount(n) {
  const v = Math.max(0, Math.floor(Number(n) || 0));
  const step = v >= 10000 ? 1000 : v >= 1000 ? 100 : 1;
  return `+${(Math.floor(v / step) * step).toLocaleString('en-US')}`;
}

/** 98.6 -> "98%" (rounded down) */
export function formatPercent(n) {
  return `${Math.max(0, Math.min(100, Math.floor(Number(n) || 0)))}%`;
}

let cached = null; // one request per visit at most

export async function getPublicStats({ signal } = {}) {
  if (!STATS_ENDPOINT_READY) return STATS_FALLBACK;
  if (cached) return cached;
  const { data } = await api.get('/v1/stats/public', { signal });
  const d = data?.data ?? data ?? {};
  cached = {
    customers: Number(d.customers) || 0,
    products: Number(d.products) || 0,
    positive_percent: Number(d.positive_percent) || 0,
    support_hours: String(d.support_hours || '').slice(0, 10),
  };
  return cached;
}
