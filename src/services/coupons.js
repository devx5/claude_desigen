import { api, getErrorMessage } from '../lib/api';

/**
 * Discount codes. The browser NEVER decides whether a code is valid or how much it takes off:
 * no code list and no percentage live in the frontend, so nobody can read or change them.
 *
 * Backend (planned, needs approval). It extends the existing POST /v1/cart/quote:
 *   POST /api/v1/cart/quote   { items: [{ variant_id, quantity }], coupon: "CODE" }
 *     -> { ..., coupon: { code, valid, message }, discount_cents, total_cents }
 *   Table coupons: code (unique, uppercase), type (percent|fixed), value, min_subtotal_cents,
 *   max_discount_cents, starts_at, ends_at, usage_limit, used_count, per_customer_limit, is_active.
 *   The server checks the code again when the order is created, and counts the use only then.
 *   Rate limit the endpoint (it already has throttle:cart-quote) so codes can't be guessed.
 *
 * Until then: the code is only recorded with the order (no discount shown or calculated here),
 * and the team applies it when they confirm the order on WhatsApp.
 */
export const COUPONS_READY = false;

const CODE_PATTERN = /^[A-Z0-9-]{3,30}$/;

/** Uppercase, no spaces; '' when it can't be a code */
export function cleanCouponCode(value) {
  const code = String(value || '').trim().toUpperCase().replace(/\s+/g, '');
  return CODE_PATTERN.test(code) ? code : '';
}

/**
 * Returns one of:
 *   { status: 'applied', code, discount, message }   server accepted it (discount in EGP)
 *   { status: 'pending', code, message }             recorded, checked when the order is confirmed
 *   { status: 'invalid', message }
 */
export async function applyCoupon(rawCode, items) {
  const code = cleanCouponCode(rawCode);
  if (!code) return { status: 'invalid', message: 'الكود ده مش مكتوب صح' };

  if (!COUPONS_READY) {
    return { status: 'pending', code, message: 'اتسجل الكود، وهيتحسب الخصم لما فريقنا يأكد طلبك' };
  }

  try {
    const { data } = await api.post('/v1/cart/quote', {
      items: items.map((i) => ({ variant_id: i.variantId ?? i.productId, quantity: i.quantity })),
      coupon: code,
    });
    if (!data?.coupon?.valid) return { status: 'invalid', message: data?.coupon?.message || 'الكود ده مش شغال' };
    return {
      status: 'applied',
      code,
      discount: Math.max(0, Number(data.discount_cents) || 0) / 100,
      message: data.coupon.message || 'تم تطبيق الخصم',
    };
  } catch (e) {
    return { status: 'invalid', message: getErrorMessage(e, 'مقدرناش نتأكد من الكود، حاولي تاني') };
  }
}
