import { api } from '../lib/api';

/**
 * Customer auth, matching the Laravel routes in routes/api.php (prefix v1/auth):
 *
 *   POST otp/send         { purpose: register|login, phone | email, channel?: whatsapp|sms }
 *   POST login            { phone, otp_code }            (phone: passwordless)
 *                         { email, password }            (email)
 *   POST register         { name, phone, otp_code }      (phone: no password)
 *                         { name, email, password, password_confirmation, otp_code }
 *   POST password/forgot  { phone | email }
 *   POST password/reset   { phone | email, otp_code, password, password_confirmation }
 *   GET  me / POST logout
 *
 * Sanctum SPA mode: the session lives in an httpOnly cookie, so no token is ever stored in JS.
 * Before the first POST we ask Laravel for the XSRF cookie (/sanctum/csrf-cookie).
 */

// Auth only works against Laravel with cookies. With dummyjson there is nothing to call.
export const AUTH_READY = import.meta.env.VITE_API_WITH_CREDENTIALS === 'true';

export class AuthUnavailableError extends Error {
  constructor() {
    super('auth backend not connected');
    this.name = 'AuthUnavailableError';
  }
}

let csrfReady = null;
function ensureCsrf() {
  if (!csrfReady) {
    const origin = new URL(import.meta.env.VITE_API_URL).origin; // /sanctum lives at the site root, not under /api
    csrfReady = api.get(`${origin}/sanctum/csrf-cookie`).catch((e) => {
      csrfReady = null;
      throw e;
    });
  }
  return csrfReady;
}

async function post(path, body) {
  if (!AUTH_READY) throw new AuthUnavailableError();
  await ensureCsrf();
  const { data } = await api.post(`/v1/auth/${path}`, { ...body, device_name: 'web' });
  return data;
}

const userFrom = (data) => data?.user ?? data?.data ?? null;

export const sendOtp = ({ purpose, phone, email, channel = 'whatsapp' }) =>
  post('otp/send', phone ? { purpose, phone, channel } : { purpose, email });

export const loginWithPhone = async (phone, otp_code) => userFrom(await post('login', { phone, otp_code }));
export const loginWithEmail = async (email, password) => userFrom(await post('login', { email, password }));

export const register = async (payload) => userFrom(await post('register', payload));

export const forgotPassword = (identity) => post('password/forgot', identity);
export const resetPassword = (payload) => post('password/reset', payload);

export async function fetchMe() {
  if (!AUTH_READY) return null;
  try {
    const { data } = await api.get('/v1/auth/me');
    return data?.data ?? data ?? null;
  } catch {
    return null; // not signed in
  }
}

/** Signs the customer out on every device (Laravel: POST v1/auth/logout-all, already in routes/api.php) */
export const logoutAll = () => post("logout-all", {});

export async function logout() {
  if (!AUTH_READY) return;
  await post('logout', {});
}

/** Arabic message for an auth error. The server's own messages are English, so they are never shown raw. */
export function authErrorMessage(error, { context } = {}) {
  if (error instanceof AuthUnavailableError) return null; // the page shows its own notice
  const res = error?.response;
  if (!res) return 'تعذر الاتصال بالخادم. اتأكد من الإنترنت وجرب تاني.';
  const { status, data } = res;
  if (status === 429) return 'محاولات كتير ورا بعض. استنى دقيقة وجرب تاني.';
  if (status === 409 || data?.code === 'account_exists') return 'فيه حساب بالبيانات دي بالفعل. سجّل دخول بدل ما تعمل حساب جديد.';
  if (status === 403) return 'الحساب ده موقوف. كلم خدمة العملاء.';
  if (status === 401) return context === 'phone' ? 'الكود غلط أو انتهت صلاحيته.' : 'البريد الإلكتروني أو كلمة المرور غلط.';
  if (status === 419) return 'انتهت الجلسة. حدّث الصفحة وجرب تاني.';
  if (status === 422) {
    const fields = Object.keys(data?.errors || {});
    if (fields.includes('otp_code') || /code/i.test(data?.message || '')) return 'الكود غلط أو انتهت صلاحيته.';
    if (fields.includes('phone')) return 'رقم الموبايل مش صحيح.';
    if (fields.includes('email')) return 'البريد الإلكتروني مش صحيح.';
    if (fields.includes('password')) return 'كلمة المرور لازم تكون 8 حروف على الأقل وفيها حروف وأرقام.';
    if (fields.includes('name')) return 'الاسم مش صحيح.';
    return 'اتأكد من البيانات وجرب تاني.';
  }
  return 'حصلت مشكلة. جرب تاني بعد شوية.';
}
