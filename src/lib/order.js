// Order helpers: totals, validation, order numbers and the WhatsApp message.
// Pure functions only (no React), so the same rules can be copied 1:1 into Laravel.
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../context/cartContextValue';
import { formatPrice } from './format';

// Public store WhatsApp number (already public in the footer). Digits only, with country code.
export const STORE_WHATSAPP = String(import.meta.env.VITE_WHATSAPP_NUMBER || '201062773439').replace(/\D/g, '');

export const GOVERNORATES = [
  'القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية', 'المنوفية',
  'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف',
  'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد',
  'مطروح', 'شمال سيناء', 'جنوب سيناء',
];

export const PAYMENT_METHODS = {
  cod: 'الدفع عند الاستلام',
};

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

/** All money math in one place. Prices here are for display; the backend recalculates them. */
export function calculateTotals(items, discountPercent = 0) {
  const subtotal = items.reduce((sum, i) => sum + Math.max(0, Number(i.price) || 0) * Math.max(1, Number(i.quantity) || 1), 0);
  const pct = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  const discount = round2((subtotal * pct) / 100);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = round2(Math.max(0, subtotal - discount + shipping));
  return { subtotal: round2(subtotal), discountPercent: pct, discount, shipping, total };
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
    payment: PAYMENT_METHODS[form.payment] ? form.payment : 'cod',
  };
  const errors = {};
  if (values.name.length < 3) errors.name = 'اكتبي الاسم بالكامل';
  if (!values.phone) errors.phone = 'رقم موبايل مصري صحيح (مثال: 01012345678)';
  if (form.altPhone && !values.altPhone) errors.altPhone = 'الرقم الإضافي غير صحيح';
  if (values.altPhone && values.altPhone === values.phone) errors.altPhone = 'اكتبي رقم مختلف عن الرقم الأساسي';
  if (!values.governorate) errors.governorate = 'اختاري المحافظة';
  if (values.city.length < 2) errors.city = 'اكتبي المدينة أو المنطقة';
  if (values.address.length < 10) errors.address = 'اكتبي العنوان بالتفصيل (الشارع، رقم العمارة، الدور)';
  return { values, errors };
}

const dateFormatter = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' });
export const formatDate = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : dateFormatter.format(d);
};

/** The message the store receives on WhatsApp */
export function buildWhatsAppMessage(order, orderUrl) {
  const c = order.customer;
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
      item.brand ? `   الماركة: ${item.brand}` : null,
      `   الكمية: ${item.quantity} × ${formatPrice(item.price)} = ${formatPrice(item.price * item.quantity)}`,
    ]),
    '',
    `💰 *الحساب*`,
    `المجموع الفرعي: ${formatPrice(order.totals.subtotal)}`,
    order.totals.discount > 0 ? `الخصم (${order.totals.discountPercent}%): -${formatPrice(order.totals.discount)}` : null,
    `الشحن: ${order.totals.shipping === 0 ? 'مجاني' : formatPrice(order.totals.shipping)}`,
    `*الإجمالي: ${formatPrice(order.totals.total)}*`,
    `طريقة الدفع: ${PAYMENT_METHODS[order.customer.payment]}`,
    '',
    orderUrl ? `🔗 تفاصيل الطلب: ${orderUrl}` : null,
  ];
  return lines.filter((l) => l !== null).join('\n');
}

export function whatsAppLink(message) {
  return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;
}
