/**
 * Payment methods. To start: cash on delivery + manual transfers (Vodafone Cash, InstaPay).
 * A manual transfer is checked by the team: the order waits as "pending verification" until
 * staff confirm the money arrived. A card gateway (Paymob / Fawry) can be added later as one
 * more entry here without changing the checkout page.
 *
 * Where to transfer is public information the customer must see, so it is not a secret.
 * Best later: the owner edits it from the dashboard (GET /api/v1/settings/payment) instead of a new build.
 * Until then it comes from .env, with these defaults. An empty value hides that method.
 */
const digits = (v) => String(v || '').replace(/\D/g, '');

export const VODAFONE_CASH_NUMBER = digits(import.meta.env.VITE_VODAFONE_CASH_NUMBER ?? '01062773439');
export const INSTAPAY_ADDRESS = String(import.meta.env.VITE_INSTAPAY_ADDRESS ?? '').trim().slice(0, 60);

export const PAYMENT_OPTIONS = [
  {
    key: 'cod',
    label: 'الدفع عند الاستلام',
    hint: 'ادفعي كاش لما الطلب يوصلك',
    manual: false,
    enabled: true,
  },
  {
    key: 'vodafone_cash',
    label: 'فودافون كاش',
    hint: 'حوّلي المبلغ وارفعي صورة التحويل',
    manual: true,
    account: VODAFONE_CASH_NUMBER,
    accountLabel: 'رقم محفظة فودافون كاش',
    enabled: /^01\d{9}$/.test(VODAFONE_CASH_NUMBER),
  },
  {
    key: 'instapay',
    label: 'إنستاباي',
    hint: 'حوّلي المبلغ وارفعي صورة التحويل',
    manual: true,
    account: INSTAPAY_ADDRESS,
    accountLabel: 'عنوان إنستاباي (IPA)',
    enabled: INSTAPAY_ADDRESS.length > 2,
  },
];

export const ENABLED_PAYMENTS = PAYMENT_OPTIONS.filter((o) => o.enabled);
export const paymentOption = (key) => PAYMENT_OPTIONS.find((o) => o.key === key) || PAYMENT_OPTIONS[0];
export const isManualPayment = (key) => Boolean(paymentOption(key)?.manual);

/** Payment state of an order. The server owns it; staff change it after checking the transfer. */
export const PAYMENT_STATUSES = {
  cod: 'الدفع عند الاستلام',
  pending_verification: 'مستني تأكيد التحويل',
  paid: 'تم تأكيد الدفع',
  rejected: 'التحويل ما اتأكدش، هنكلمك',
};

export const initialPaymentStatus = (method) => (isManualPayment(method) ? 'pending_verification' : 'cod');

// Transfer screenshot: checked here for a quick message, and again on the server
// (real file type from its bytes, size, stored privately; only staff can open it).
export const PROOF_MAX_BYTES = 5 * 1024 * 1024;
export const PROOF_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function validatePaymentProof(file) {
  if (!file) return 'ارفعي صورة التحويل';
  if (!PROOF_TYPES.includes(file.type)) return 'الصورة لازم تكون JPG أو PNG أو WEBP';
  if (file.size > PROOF_MAX_BYTES) return 'حجم الصورة أكبر من 5 ميجا';
  if (file.size < 1024) return 'الصورة مش واضحة، ارفعي صورة تانية';
  return '';
}

/** Transfer reference typed by the customer (optional): letters and digits only */
export const cleanPaymentRef = (v) => String(v || '').replace(/[^\dA-Za-z-]/g, '').slice(0, 40);
