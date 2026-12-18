import { api } from '../lib/api';

/**
 * The store's real Google rating.
 *
 * Backend (Laravel): GET /api/v1/store/google-rating
 *   -> { data: { rating: 4.8, count: 132, review_url: "https://search.google.com/local/writereview?placeid=..." } }
 *   The server calls Google Places API with its own key (Laravel .env, never here) and caches it ~24h.
 *
 * Until then: only the "write a review" link is real, built from the public Place ID in
 * VITE_GOOGLE_PLACE_ID. No rating numbers are shown until the backend sends real ones.
 */
const ENDPOINT_READY = false;

const PLACE_ID = String(import.meta.env.VITE_GOOGLE_PLACE_ID || '').trim();

export const GOOGLE_REVIEW_URL = PLACE_ID
  ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(PLACE_ID)}`
  : '';


/** { rating, count, reviewUrl } or null when there is nothing real to show */
export async function getGoogleRating({ signal } = {}) {
  let raw = null;
  if (ENDPOINT_READY) {
    const { data } = await api.get('/store/google-rating', { signal });
    raw = data?.data ?? data;
  }
  const reviewUrl = String(raw?.review_url || GOOGLE_REVIEW_URL);
  const count = Number(raw?.count) || 0;
  if (!reviewUrl && !count) return null;
  return {
    rating: count ? Math.round(Number(raw.rating) * 10) / 10 : 0,
    count,
    reviewUrl: reviewUrl.startsWith('https://') ? reviewUrl : '',
  };
}
