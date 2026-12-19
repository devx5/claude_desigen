import { api } from '../lib/api';
import { GOVERNORATES, normalizeEgyptPhone } from '../lib/order';
import { AUTH_READY, logoutAll } from './auth';
import { passwordValid } from '../lib/authValidation';
import { listMyOrders } from './orders';

/**
 * "حسابي": the signed-in customer's profile, addresses, security, privacy and preferences.
 * Pages call these functions only, so connecting Laravel = set ACCOUNT_API_READY to true.
 *
 * Backend contract (Laravel, /api/v1, auth:sanctum + role:customer, session cookie, no token in JS):
 *
 * GET    /me                      -> { data: Me }
 * PATCH  /me                      { name, birth_day?, birth_month?, birth_year? } -> { data: Me }
 *        birth_year is optional and only allowed with day + month (Laravel: nullable|integer|between:BIRTH_YEAR_MIN,now-13)
 *   Only these fields. Phone, email, password and points are never changed through PATCH /me.
 *
 * POST   /me/contact-change       { type: phone|email, value }  sends a 6-digit code to the NEW value
 * POST   /me/contact-change/verify { type, value, otp_code }   -> { data: Me }
 *   The new phone/email must not belong to another account (422). Throttle like otp/send.
 *
 * GET    /me/addresses            -> { data: [Address] }      (max 10 per customer)
 * POST   /me/addresses            AddressInput                -> { data: Address }
 * PUT    /me/addresses/{id}       AddressInput                -> { data: Address }
 * DELETE /me/addresses/{id}       -> 204
 * POST   /me/addresses/{id}/default -> { data: [Address] }
 *   Every query is scoped to the signed-in user (an id from another customer -> 404).
 *
 * PUT    /me/password             { current_password, password, password_confirmation } -> 204
 *   Accounts made with email only. Ends the other sessions (auth_version + 1).
 * POST   /auth/logout-all         (already in routes/api.php)
 *
 * GET    /me/preferences          -> { data: { offers_whatsapp, offers_email } }
 * PATCH  /me/preferences          { offers_whatsapp?, offers_email? }
 *   Order updates are always sent (they are part of the service), so they are not a preference.
 *
 * POST   /me/export               -> 202  a copy of the customer's data is prepared and sent to her
 *                                     verified email/WhatsApp (Egypt PDPL 151/2020). Throttle 1/day.
 * POST   /me/delete/otp           sends a code to her phone/email
 * POST   /me/delete               { otp_code } -> { data: Me }   deletion_scheduled_at = now + 14 days
 * DELETE /me/delete               cancels the scheduled deletion -> { data: Me }
 *   After 14 days a job deletes the account and personal data; order invoices the law requires
 *   are kept without her name/phone/address.
 *
 * Me: { id, name, phone, email, phone_verified_at, email_verified_at, has_password,
 *       birth_day, birth_month, birth_year, points_balance, created_at, deletion_scheduled_at }
 * Address: { id, label, name, phone, alt_phone, governorate, city, address, landmark, is_default }
 *
 * Until then, `npm run dev` shows a sample signed-in customer (account.sample.js) so the pages can be
 * reviewed. The sample file is never part of the production build.
 */
export const ACCOUNT_API_READY = false;

/** Dev only: sample customer while neither login nor the account API is connected */
export const ACCOUNT_PREVIEW = import.meta.env.DEV && !ACCOUNT_API_READY && !AUTH_READY;

export const MAX_ADDRESSES = 10;
export const ADDRESS_LABELS = ['البيت', 'الشغل', 'عنوان تاني'];
export const DELETION_GRACE_DAYS = 14;

export class AccountUnavailableError extends Error {
  constructor() {
    super('الخدمة دي هتشتغل قريب');
    this.name = 'AccountUnavailableError';
  }
}

// `false ? … : null` in production, so the sample file is left out of the build
const loadSample = import.meta.env.DEV ? () => import('./account.sample') : null;
let sampleStore = null;
async function sample() {
  if (!ACCOUNT_PREVIEW || !loadSample) throw new AccountUnavailableError();
  if (!sampleStore) sampleStore = (await loadSample()).createSampleAccount();
  return sampleStore;
}
const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const unwrap = (data) => data?.data ?? data;

/* ---------- shapes ---------- */

export function normalizeMe(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const day = Number(raw.birth_day);
  const month = Number(raw.birth_month);
  const year = Number(raw.birth_year);
  return {
    id: raw.id,
    name: String(raw.name ?? ''),
    phone: String(raw.phone ?? ''),
    email: String(raw.email ?? ''),
    phoneVerified: Boolean(raw.phone_verified_at),
    emailVerified: Boolean(raw.email_verified_at),
    hasPassword: Boolean(raw.has_password),
    birthday: day >= 1 && day <= 31 && month >= 1 && month <= 12 ? { day, month, year: year >= BIRTH_YEAR_MIN ? year : null } : null,
    points: Number(raw.points_balance) || 0,
    createdAt: raw.created_at || '',
    deletionScheduledAt: raw.deletion_scheduled_at || null,
  };
}

function normalizeAddress(raw) {
  if (!raw || raw.id == null) return null;
  return {
    id: raw.id,
    label: String(raw.label ?? ''),
    name: String(raw.name ?? ''),
    phone: String(raw.phone ?? ''),
    altPhone: String(raw.alt_phone ?? ''),
    governorate: String(raw.governorate ?? ''),
    city: String(raw.city ?? ''),
    address: String(raw.address ?? ''),
    landmark: String(raw.landmark ?? ''),
    isDefault: Boolean(raw.is_default),
  };
}

const toAddressInput = (v) => ({
  label: v.label,
  name: v.name,
  phone: v.phone,
  alt_phone: v.altPhone || null,
  governorate: v.governorate,
  city: v.city,
  address: v.address,
  landmark: v.landmark || null,
  is_default: Boolean(v.isDefault),
});

/* ---------- validation (the server checks everything again) ---------- */

/** Birthday year: optional. Customers must be at least 13 (store terms / data law). */
export const BIRTH_YEAR_MIN = 1930;
export const birthYearMax = () => new Date().getFullYear() - 13;

export function validateProfile(form) {
  const errors = {};
  const name = String(form.name || '').trim().replace(/\s+/g, ' ').slice(0, 80);
  if (name.length < 2) errors.name = 'اكتبي اسمك';
  const day = Number(form.birthDay) || 0;
  const month = Number(form.birthMonth) || 0;
  const year = Number(form.birthYear) || 0;
  if ((day && !month) || (!day && month)) errors.birthday = 'اختاري اليوم والشهر مع بعض، أو سيبيهم فاضيين';
  else if (year && !day) errors.birthday = 'اختاري اليوم والشهر مع السنة';
  else if (year && (year < BIRTH_YEAR_MIN || year > birthYearMax())) errors.birthday = 'السنة دي مش صحيحة';
  else if (day && new Date(year || 2024, month - 1, day).getMonth() !== month - 1) errors.birthday = 'التاريخ ده مش موجود';
  return { values: { name, birthDay: day || null, birthMonth: month || null, birthYear: (day && year) || null }, errors };
}

export function validateContactValue(type, raw) {
  if (type === 'phone') {
    const phone = normalizeEgyptPhone(raw);
    return phone ? { value: phone } : { error: 'رقم موبايل مصري صحيح، زي 01012345678' };
  }
  const email = String(raw || '').trim().toLowerCase().slice(0, 120);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? { value: email } : { error: 'البريد الإلكتروني مش مكتوب صح' };
}

export function validateAddress(form) {
  const errors = {};
  const clean = (v, max) => String(v || '').trim().replace(/\s+/g, ' ').slice(0, max);
  const values = {
    label: ADDRESS_LABELS.includes(form.label) ? form.label : ADDRESS_LABELS[0],
    name: clean(form.name, 80),
    phone: normalizeEgyptPhone(form.phone) || '',
    altPhone: '',
    governorate: GOVERNORATES.includes(form.governorate) ? form.governorate : '',
    city: clean(form.city, 60),
    address: clean(form.address, 250),
    landmark: clean(form.landmark, 120),
    isDefault: Boolean(form.isDefault),
  };
  if (values.name.length < 2) errors.name = 'اكتبي اسم المستلمة';
  if (!values.phone) errors.phone = 'رقم موبايل مصري صحيح، زي 01012345678';
  if (String(form.altPhone || '').trim()) {
    values.altPhone = normalizeEgyptPhone(form.altPhone) || '';
    if (!values.altPhone) errors.altPhone = 'الرقم الإضافي مش مكتوب صح';
  }
  if (!values.governorate) errors.governorate = 'اختاري المحافظة';
  if (values.city.length < 2) errors.city = 'اكتبي المدينة أو المنطقة';
  if (values.address.length < 8) errors.address = 'اكتبي العنوان بالتفصيل: الشارع ورقم العمارة والدور';
  return { values, errors };
}

export function validatePasswordChange(form) {
  const errors = {};
  if (!form.current) errors.current = 'اكتبي كلمة السر الحالية';
  if (!passwordValid(String(form.password || ''))) errors.password = 'كلمة السر لازم 8 على الأقل وفيها حروف وأرقام';
  else if (form.password === form.current) errors.password = 'اختاري كلمة سر مختلفة عن الحالية';
  if (form.confirmation !== form.password) errors.confirmation = 'كلمتين السر مش زي بعض';
  return errors;
}

/* ---------- profile ---------- */

export async function getProfile() {
  if (ACCOUNT_API_READY) return normalizeMe(unwrap((await api.get('/v1/me')).data));
  const s = await sample();
  return normalizeMe(s.me);
}

export async function updateProfile({ name, birthDay, birthMonth, birthYear }) {
  const body = { name, birth_day: birthDay, birth_month: birthMonth, birth_year: birthYear };
  if (ACCOUNT_API_READY) return normalizeMe(unwrap((await api.patch('/v1/me', body)).data));
  const s = await sample();
  await wait();
  Object.assign(s.me, body);
  return normalizeMe(s.me);
}

export async function requestContactChange(type, value) {
  if (ACCOUNT_API_READY) {
    await api.post('/v1/me/contact-change', { type, value });
    return;
  }
  await sample();
  await wait();
}

export async function confirmContactChange(type, value, code) {
  if (ACCOUNT_API_READY) {
    return normalizeMe(unwrap((await api.post('/v1/me/contact-change/verify', { type, value, otp_code: code })).data));
  }
  const s = await sample();
  await wait();
  s.me[type] = value;
  s.me[`${type}_verified_at`] = new Date().toISOString();
  return normalizeMe(s.me);
}

/* ---------- addresses ---------- */

export async function listAddresses() {
  if (ACCOUNT_API_READY) {
    const list = unwrap((await api.get('/v1/me/addresses')).data);
    return (Array.isArray(list) ? list : []).map(normalizeAddress).filter(Boolean);
  }
  const s = await sample();
  return s.addresses.map(normalizeAddress);
}

function sampleSetDefault(s, id) {
  s.addresses.forEach((a) => {
    a.is_default = a.id === id;
  });
}

export async function saveAddress(values, id = null) {
  const body = toAddressInput(values);
  if (ACCOUNT_API_READY) {
    const { data } = id ? await api.put(`/v1/me/addresses/${encodeURIComponent(id)}`, body) : await api.post('/v1/me/addresses', body);
    return normalizeAddress(unwrap(data));
  }
  const s = await sample();
  await wait();
  let row;
  if (id) {
    row = s.addresses.find((a) => a.id === id);
    if (!row) throw new Error('العنوان ده مش موجود');
    Object.assign(row, body);
  } else {
    if (s.addresses.length >= MAX_ADDRESSES) throw new Error(`أقصى عدد ${MAX_ADDRESSES} عناوين`);
    row = { ...body, id: `a${Date.now()}` };
    s.addresses.push(row);
  }
  if (body.is_default || s.addresses.length === 1) sampleSetDefault(s, row.id);
  return normalizeAddress(row);
}

export async function deleteAddress(id) {
  if (ACCOUNT_API_READY) {
    await api.delete(`/v1/me/addresses/${encodeURIComponent(id)}`);
    return;
  }
  const s = await sample();
  await wait();
  const wasDefault = s.addresses.find((a) => a.id === id)?.is_default;
  s.addresses = s.addresses.filter((a) => a.id !== id);
  if (wasDefault && s.addresses[0]) s.addresses[0].is_default = true;
}

export async function setDefaultAddress(id) {
  if (ACCOUNT_API_READY) {
    const list = unwrap((await api.post(`/v1/me/addresses/${encodeURIComponent(id)}/default`)).data);
    return (Array.isArray(list) ? list : []).map(normalizeAddress).filter(Boolean);
  }
  const s = await sample();
  await wait(200);
  sampleSetDefault(s, id);
  return s.addresses.map(normalizeAddress);
}

/* ---------- orders ---------- */

/** The customer's orders (server when ready, otherwise this device; plus the sample in preview) */
export async function listAccountOrders({ signedIn }) {
  const own = await listMyOrders({ signedIn });
  const all = ACCOUNT_PREVIEW && signedIn ? [...own, ...(await sample()).orders] : own;
  return [...all].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

/* ---------- security & privacy ---------- */

export async function changePassword({ current, password, confirmation }) {
  if (ACCOUNT_API_READY) {
    await api.put('/v1/me/password', { current_password: current, password, password_confirmation: confirmation });
    return;
  }
  await sample();
  await wait();
}

export async function signOutEverywhere() {
  if (ACCOUNT_API_READY || AUTH_READY) {
    await logoutAll();
    return;
  }
  await sample();
  await wait();
}

export async function requestDataExport() {
  if (ACCOUNT_API_READY) {
    await api.post('/v1/me/export');
    return;
  }
  await sample();
  await wait();
}

export async function sendDeletionCode() {
  if (ACCOUNT_API_READY) {
    await api.post('/v1/me/delete/otp');
    return;
  }
  await sample();
  await wait();
}

export async function scheduleDeletion(code) {
  if (ACCOUNT_API_READY) return normalizeMe(unwrap((await api.post('/v1/me/delete', { otp_code: code })).data));
  const s = await sample();
  await wait();
  s.me.deletion_scheduled_at = new Date(Date.now() + DELETION_GRACE_DAYS * 86400000).toISOString();
  return normalizeMe(s.me);
}

export async function cancelDeletion() {
  if (ACCOUNT_API_READY) return normalizeMe(unwrap((await api.delete('/v1/me/delete')).data));
  const s = await sample();
  await wait();
  s.me.deletion_scheduled_at = null;
  return normalizeMe(s.me);
}

/* ---------- preferences ---------- */

const normalizePrefs = (raw) => ({ offersWhatsapp: Boolean(raw?.offers_whatsapp), offersEmail: Boolean(raw?.offers_email) });

export async function getPreferences() {
  if (ACCOUNT_API_READY) return normalizePrefs(unwrap((await api.get('/v1/me/preferences')).data));
  const s = await sample();
  return normalizePrefs(s.preferences);
}

export async function updatePreferences({ offersWhatsapp, offersEmail }) {
  const body = { offers_whatsapp: offersWhatsapp, offers_email: offersEmail };
  if (ACCOUNT_API_READY) return normalizePrefs(unwrap((await api.patch('/v1/me/preferences', body)).data));
  const s = await sample();
  await wait(200);
  Object.assign(s.preferences, body);
  return normalizePrefs(s.preferences);
}
