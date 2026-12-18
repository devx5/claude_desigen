import { api } from '../lib/api';
import { STORE_TESTIMONIALS } from '../data/testimonials';

/**
 * Store reviews for the home page.
 *
 * Backend (planned, needs approval):
 *   GET /api/v1/reviews/summary              -> { data: { average, count } }   approved reviews only
 *   GET /api/v1/reviews?featured=1&limit=6   -> { data: [review, ...] }
 *   review: { id, rating, comment, created_at, customer_name, verified_purchase,
 *             product: { id, name } | null }
 * A review is "verified" only when the server links it to a delivered order.
 * Flip ENDPOINT_READY when the endpoints exist.
 *
 * Until then: the real testimonials in data/testimonials.js, or nothing at all (never made-up reviews).
 */
const ENDPOINT_READY = false;

export const REVIEW_SOURCES = {
  whatsapp: 'من واتساب',
  instagram: 'من إنستجرام',
  google: 'من Google',
};

// "Sara Mohamed" -> "Sara M." so full names are never shown
function shortName(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'عميلة';
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1].charAt(0)}.` : parts[0];
}

export function normalizeReview(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const comment = String(raw.comment ?? raw.body ?? '').trim().slice(0, 600);
  const rating = Math.max(1, Math.min(5, Math.round(Number(raw.rating) || 0)));
  if (!comment || !rating) return null;
  const product = raw.product && typeof raw.product === 'object' ? raw.product : null;
  return {
    id: raw.id,
    name: shortName(raw.customer_name ?? raw.name),
    rating,
    comment,
    date: raw.created_at ?? raw.date ?? '',
    verified: Boolean(raw.verified_purchase),
    source: REVIEW_SOURCES[raw.source] ? raw.source : '',
    product: product ? { id: product.id, title: String(product.name ?? product.title ?? '') } : null,
  };
}

function summarize(reviews) {
  if (!reviews.length) return null;
  const average = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  return { average: Math.round(average * 10) / 10, count: reviews.length };
}

/** { summary: { average, count } | null, reviews: [...] } */
export async function getStoreReviews({ signal } = {}) {
  if (!ENDPOINT_READY) {
    const reviews = STORE_TESTIMONIALS.map(normalizeReview).filter(Boolean);
    return { summary: summarize(reviews), reviews };
  }
  const [summaryRes, listRes] = await Promise.all([
    api.get('/reviews/summary', { signal }),
    api.get('/reviews', { signal, params: { featured: 1, limit: 6 } }),
  ]);
  const s = summaryRes.data?.data ?? summaryRes.data;
  const list = listRes.data?.data ?? listRes.data ?? [];
  return {
    summary: s?.count > 0 ? { average: Math.round(Number(s.average) * 10) / 10, count: Number(s.count) } : null,
    reviews: (Array.isArray(list) ? list : []).map(normalizeReview).filter(Boolean),
  };
}

/**
 * Send a new review. When the backend is ready: POST /api/v1/reviews { name, rating, comment }
 * (the server validates, rate-limits and moderates it). Returns the review to show.
 */
export async function submitReview({ name, rating, comment }) {
  const review = {
    name: String(name).trim().slice(0, 80),
    rating: Math.max(1, Math.min(5, Math.round(Number(rating)))),
    comment: String(comment).trim().slice(0, 1000),
  };
  if (ENDPOINT_READY) {
    const res = await api.post('/reviews', review);
    return normalizeReview(res.data?.data ?? res.data);
  }
  return normalizeReview({ ...review, id: `local-${Date.now()}`, date: new Date().toISOString() });
}
