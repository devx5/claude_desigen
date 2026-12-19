// Order helpers: totals, validation, order numbers and the WhatsApp message.
// Pure functions only (no React), so the same rules can be copied 1:1 into Laravel.
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../context/cartContextValue';
import { formatPrice } from './format';
import { PAYMENT_OPTIONS, ENABLED_PAYMENTS, PAYMENT_STATUSES, paymentOption, cleanPaymentRef } from './payment';

// Public store WhatsApp number (already public in the footer). Digits only, with country code.
export const STORE_WHATSAPP = String(import.meta.env.VITE_WHATSAPP_NUMBER || '201062773439').replace(/\D/g, '');

export const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية', 'المنوفية',
  'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف',
  'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد',
  'مطروح', 'شمال سيناء', 'جنوب سيناء',
];

/** key -> Arabic label, for every method (old orders keep showing the right name) */
export const PAYMENT_METHODS = Object.fromEntries(PAYMENT_OPTIONS.map((o) => [o.key, o.label]));

/** Order lifecycle, in order. The backend will own the real status later. */
export const ORDER_STATUSES = [
  { key: 'received', label: 'تم استلام الطلب', hint: 'وصلنا طلبك وهيتراجع خلال ساعات العمل' },
  { key: 'confirmed', label: 'تم تأكيد الطلب', hint: 'فريقنا كلمك وأكد التفاصيل والعنوان' },
  { key: 'preparing', label: 'جاري التجهيز', hint: 'بنجهز منتجاتك ونغلفها بعناية' },
  { key: 'shipped', label: 'تم الشحن', hint: 'الطلب مع شركة الشحن وفي الطريق ليكي' },
  { key: 'delivered', label: 'تم التوصيل', hint: 'وصل الطلب، نتمنى تكون التجربة عجبتك' },
];
export const CANCELLED_STATUS = { key: 'cancelled', label: 'تم إلغاء الطلب', hint: 'تواصلي معانا لو محتاجة أي مساعدة' };

export function statusInfo(key) {
  return ORDER_STATUSES.find((s) => s.key === key) || (key === CANCELLED_STATUS.key ? CANCELLED_STATUS : ORDER_STATUSES[0]);
}

/**
 * All money math in one place. Prices here are for display; the backend recalculates them.
 * discount is an amount the SERVER confirmed (services/coupons). The browser never works out a discount
 * itself, so changing anything in the browser can't lower the price.
 */
export function calculateTotals(items, { discount: serverDiscount = 0 } = {}) {
  const subtotal = items.reduce((sum, i) => sum + Math.max(0, Number(i.price) || 0) * Math.max(1, Number(i.quantity) || 1), 0);
  const discount = round2(Math.min(subtotal, Math.max(0, Number(serverDiscount) || 0)));
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = round2(Math.max(0, subtotal - discount + shipping));
  return { subtotal: round2(subtotal), discount, shipping, total };
}

const round2 = (n) => Math.round(n * 100) / 100;

/** "MK-261218-7QK4PZ": date + 6 random characters (no 0/O/1/I to avoid confusion when read on the phone) */
export function createOrderNumber(date = new Date()) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const rand = [...bytes].map((b) => alphabet[b % alphabet.length]).join('');
  const yy = String(date.getFullYear()).slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `MK-${yy}${mm}${dd}-${rand}`;
}

export const ORDER_NUMBER_PATTERN = /^MK-\d{6}-[A-Z2-9]{6}$/;

/** Egyptian mobile: 010 / 011 / 012 / 015 + 8 digits. Accepts Arabic digits and +20. */
export function normalizeEgyptPhone(value) {
  let digits = String(value || '')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\D/g, '');
  if (digits.startsWith('20') && digits.length === 12) digits = `0${digits.slice(2)}`;
  return /^01[0125]\d{8}$/.test(digits) ? digits : null;
}

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/** Returns { values, errors }; errors is empty when the form is valid */
export function validateCustomer(form) {
  const values = {
    name: clean(form.name, 80),
    phone: normalizeEgyptPhone(form.phone),
    altPhone: form.altPhone ? normalizeEgyptPhone(form.altPhone) : '',
    governorate: GOVERNORATES.includes(form.governorate) ? form.governorate : '',
    city: clean(form.city, 60),
    address: clean(form.address, 250),
    notes: clean(form.notes, 300),
    payment: ENABLED_PAYMENTS.some((o) => o.key === form.payment) ? form.payment : '',
    paymentRef: cleanPaymentRef(form.paymentRef),
  };
  const errors = {};
  if (values.name.length < 3) errors.name = 'اكتبي الاسم بالكامل';
  if (!values.phone) errors.phone = 'رقم موبايل مصري صحيح (مثال: 01012345678)';
  if (form.altPhone && !values.altPhone) errors.altPhone = 'الرقم الإضافي غير صحيح';
  if (values.altPhone && values.altPhone === values.phone) errors.altPhone = 'اكتبي رقم مختلف عن الرقم الأساسي';
  if (!values.governorate) errors.governorate = 'اختاري المحافظة';
  if (values.city.length < 2) errors.city = 'اكتبي المدينة أو المنطقة';
  if (values.address.length < 10) errors.address = 'اكتبي العنوان بالتفصيل (الشارع، رقم العمارة، الدور)';
  if (!values.payment) errors.payment = 'اختاري طريقة الدفع';
  return { values, errors };
}

const dateFormatter = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' });
export const formatDate = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : dateFormatter.format(d);
};

/**
 * Order summary as a WhatsApp message. Until the orders API is on, this is how the store receives
 * the order; after that it is only a summary the customer can keep or send.
 */
export function buildWhatsAppMessage(order, orderUrl) {
  const c = order.customer;
  const pay = order.payment || { method: c.payment || 'cod' };
  const manual = paymentOption(pay.method).manual;
  const lines = [
    `🛍️ *طلب جديد من مكه ستور*`,
    `رقم الطلب: *${order.number}*`,
    `التاريخ: ${formatDate(order.createdAt)}`,
    '',
    `👤 *بيانات العميل*`,
    `الاسم: ${c.name}`,
    `الموبايل: ${c.phone}`,
    c.altPhone ? `رقم إضافي: ${c.altPhone}` : null,
    `العنوان: ${c.governorate} - ${c.city}`,
    `${c.address}`,
    c.notes ? `ملاحظات: ${c.notes}` : null,
    '',
    `📦 *المنتجات (${order.items.reduce((s, i) => s + i.quantity, 0)} قطعة)*`,
    ...order.items.flatMap((item, idx) => [
      `${idx + 1}) ${item.title}`,
      `   كود المنتج (ID): ${item.productId ?? item.key}`,
      item.variantLabel ? `   الاختيار: ${item.variantLabel}` : null,
      item.brand ? `   الماركة: ${item.brand}` : null,
      `   الكمية: ${item.quantity} × ${formatPrice(item.price)} = ${formatPrice(item.price * item.quantity)}`,
    ]),
    '',
    `💰 *الحساب*`,
    `المجموع الفرعي: ${formatPrice(order.totals.subtotal)}`,
    order.totals.discount > 0 ? `الخصم: -${formatPrice(order.totals.discount)}` : null,
    order.coupon ? `🏷️ كود خصم: *${order.coupon}* (يتراجع ويتحسب الخصم عند التأكيد)` : null,
    `الشحن: ${order.totals.shipping === 0 ? 'مجاني' : formatPrice(order.totals.shipping)}`,
    `*الإجمالي: ${formatPrice(order.totals.total)}*`,
    `طريقة الدفع: ${PAYMENT_METHODS[pay.method] || PAYMENT_METHODS.cod}`,
    manual ? `حالة الدفع: ${PAYMENT_STATUSES[pay.status] || PAYMENT_STATUSES.pending_verification}` : null,
    manual && pay.reference ? `رقم العملية: ${pay.reference}` : null,
    manual ? (pay.proofUploaded ? '📎 صورة التحويل اترفعت مع الطلب' : '📎 هبعت صورة التحويل في الرسالة الجاية') : null,
    '',
    orderUrl ? `🔗 تفاصيل الطلب: ${orderUrl}` : null,
  ];
  return lines.filter((l) => l !== null).join('\n');
}

export function whatsAppLink(message) {
  return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;
}
