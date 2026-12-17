import axios from 'axios';

/**
 * The only HTTP client in the app. Every backend call goes through it.
 *
 * Security rules for the frontend (everything below ships to the browser, anyone can read it):
 * - VITE_* variables are PUBLIC. Put only the API URL and harmless settings in them.
 *   Never put secret keys, DB passwords, payment secret keys or admin tokens in .env here.
 *   Those live in the Laravel .env only.
 * - Auth: use Laravel Sanctum SPA auth (httpOnly session cookie + XSRF token).
 *   The browser sends the cookie by itself; JavaScript never sees the token,
 *   so we don't keep tokens in localStorage (XSS can't steal them).
 * - Prices and totals shown here are for display. The backend recalculates them
 *   on checkout from its own database and never trusts a price sent by the browser.
 */

const baseURL = import.meta.env.VITE_API_URL;

if (!baseURL) {
  // Fails loudly in development instead of calling a wrong URL
  console.error('VITE_API_URL is not set. Copy .env.example to .env.local and fill it in.');
}

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  // true for Laravel Sanctum (cookies). Keep false for public test APIs like dummyjson.
  withCredentials: import.meta.env.VITE_API_WITH_CREDENTIALS === 'true',
  withXSRFToken: import.meta.env.VITE_API_WITH_CREDENTIALS === 'true',
});

/** true when a request was cancelled on purpose (component unmounted) */
export function isCancelled(error) {
  return axios.isCancel?.(error) || error?.code === 'ERR_CANCELED';
}

/** A short Arabic message for the UI; never show raw server errors to the customer */
export function getErrorMessage(error, fallback = 'حدث خطأ، حاول مرة أخرى.') {
  if (!error?.response) return 'تعذر الاتصال بالخادم، تأكد من الإنترنت.';
  const status = error.response.status;
  if (status === 401) return 'من فضلك سجّل الدخول أولاً.';
  if (status === 404) return 'العنصر المطلوب غير موجود.';
  if (status === 419) return 'انتهت الجلسة، حدّث الصفحة.';
  if (status === 422) return error.response.data?.message || 'تأكد من البيانات المدخلة.';
  if (status === 429) return 'طلبات كثيرة، حاول بعد قليل.';
  return fallback;
}
