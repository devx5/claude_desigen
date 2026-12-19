import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Truck, Lock, ChevronLeft, User, Phone, MapPin, Banknote, Copy, Check, Upload, ImageIcon } from 'lucide-react';
import Seo from '../components/Seo';
import SavedAddressPicker from '../components/account/SavedAddressPicker';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { useCart } from '../context/cartContextValue';
import { formatPrice } from '../lib/format';
import { getSafeImageUrl } from '../lib/safeImageUrl';
import {
  GOVERNORATES,
  calculateTotals,
  validateCustomer,
  buildWhatsAppMessage,
  whatsAppLink,
} from '../lib/order';
import { createOrder, newCheckoutKey, ORDERS_API_READY } from '../services/orders';
import { ENABLED_PAYMENTS, paymentOption, isManualPayment, validatePaymentProof, PROOF_TYPES } from '../lib/payment';
import { getErrorMessage } from '../lib/api';
import { cleanCouponCode } from '../services/coupons';
import { track, toAnalyticsItem } from '../lib/analytics';

const SAVED_CUSTOMER_KEY = 'mk_customer_v1';

// Remember the address on this device so the next order is faster (no passwords or payment data here)
function loadSavedCustomer() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_CUSTOMER_KEY) || 'null');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

const EMPTY_FORM = { name: '', phone: '', altPhone: '', governorate: '', city: '', address: '', notes: '', payment: 'cod', paymentRef: '' };

function Field({ id, label, required, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-gray-700 mb-1.5">
        {label} {required && <span className="text-pink-600" aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[11px] font-semibold text-red-500 mt-1" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>
      )}
    </div>
  );
}

const inputClass = (hasError) =>
  `w-full bg-gray-50 border rounded-xl px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
    hasError ? 'border-red-300 focus:ring-red-100 focus:border-red-400' : 'border-gray-200 focus:ring-pink-100 focus:border-pink-500'
  }`;

export default function CheckoutPage() {
  const { items, count, clearCart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  // Only the code text comes from the cart. Its discount is decided by the server when the order is confirmed.
  const coupon = cleanCouponCode(location.state?.coupon);

  const [form, setForm] = useState(() => ({ ...EMPTY_FORM, ...loadSavedCustomer(), notes: '' }));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [copiedAccount, setCopiedAccount] = useState(false);
  // One key per checkout attempt: a double click or a retry never creates two orders on the server
  const [checkoutKey] = useState(newCheckoutKey);
  const selectedPayment = paymentOption(form.payment);
  const manualPayment = isManualPayment(form.payment);

  useEffect(() => {
    if (items.length) track('begin_checkout', { items: items.map((i) => toAnalyticsItem(i)), coupon: coupon || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (items.length === 0 && !submitting) return <Navigate to="/cart" replace />;

  const totals = calculateTotals(items);

  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText(selectedPayment.account);
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const pickProof = (e) => {
    const file = e.target.files?.[0] || null;
    setProofFile(file);
    setErrors((er) => ({ ...er, proof: file ? validatePaymentProof(file) || undefined : undefined }));
  };

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  // A saved address from the account fills the delivery fields (the customer can still edit them)
  const useSavedAddress = (a) => {
    setForm((f) => ({
      ...f,
      name: a.name || f.name,
      phone: a.phone || f.phone,
      altPhone: a.altPhone || '',
      governorate: a.governorate,
      city: a.city,
      address: [a.address, a.landmark].filter(Boolean).join('، ').slice(0, 250),
    }));
    setErrors((er) => ({ ...er, name: undefined, phone: undefined, altPhone: undefined, governorate: undefined, city: undefined, address: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const { values, errors: found } = validateCustomer(form);
    if (manualPayment) {
      const proofError = validatePaymentProof(proofFile);
      if (proofError) found.proof = proofError;
    }
    if (!agreed) found.agreed = 'لازم توافقي على الشروط والأحكام وسياسة الاسترجاع';
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.getElementById(`co-${first}`)?.focus();
      return;
    }

    // Until the orders API is on, the store receives the order on WhatsApp. Open that window NOW,
    // inside the click, or the browser blocks it as a popup. The real link is set right after.
    const waWindow = ORDERS_API_READY ? null : window.open('', '_blank');
    setSubmitting(true);

    try {
      const order = await createOrder({
        items,
        customer: values,
        coupon,
        paymentProof: manualPayment ? proofFile : null,
        checkoutKey,
      });
      track('purchase', {
        transaction_id: order.number,
        value: order.totals.total,
        shipping: order.totals.shipping,
        coupon: coupon || undefined,
        items: order.items.map((i) => toAnalyticsItem(i)),
      });
      const orderUrl = `${window.location.origin}/order/${order.number}`;
      const link = whatsAppLink(buildWhatsAppMessage(order, orderUrl));

      if (waWindow) {
        waWindow.opener = null;
        waWindow.location.href = link;
      }

      try {
        const { name, phone, altPhone, governorate, city, address } = values;
        localStorage.setItem(SAVED_CUSTOMER_KEY, JSON.stringify({ name, phone, altPhone, governorate, city, address }));
      } catch {
        /* not important */
      }

      clearCart();
      navigate(`/order/${order.number}`, { replace: true, state: { justPlaced: true, whatsappOpened: Boolean(waWindow) } });
    } catch (err) {
      waWindow?.close();
      setSubmitting(false);
      setErrors({ submit: getErrorMessage(err, 'حصلت مشكلة أثناء تسجيل الطلب، حاولي تاني') });
    }
  };

  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-screen py-8" dir="rtl">
      <Seo title="إتمام الطلب" path="/checkout" noindex />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Steps */}
        <nav aria-label="خطوات الشراء" className="flex items-center gap-2 text-xs font-semibold text-gray-600 mb-6">
          <Link to="/cart" className="hover:text-pink-600">السلة</Link>
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-pink-600" aria-current="step">بيانات التوصيل</span>
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>تأكيد الطلب</span>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-8">إتمام الطلب</h1>

        <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Contact */}
            <section className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-5">
                <User className="w-5 h-5 text-pink-600" aria-hidden="true" />
                بيانات التواصل
              </h2>
              <SavedAddressPicker onPick={useSavedAddress} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Field id="co-name" label="الاسم بالكامل" required error={errors.name}>
                    <input id="co-name" type="text" autoComplete="name" maxLength={80} value={form.name} onChange={update('name')}
                      aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'co-name-error' : undefined}
                      placeholder="مثال: سارة أحمد محمد" className={inputClass(errors.name)} />
                  </Field>
                </div>
                <Field id="co-phone" label="رقم الموبايل" required error={errors.phone} hint="هنكلمك عليه لتأكيد الطلب">
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute top-1/2 -translate-y-1/2 left-3" aria-hidden="true" />
                    <input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={16} value={form.phone} onChange={update('phone')}
                      aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'co-phone-error' : undefined}
                      placeholder="01012345678" className={`${inputClass(errors.phone)} pl-9 text-left`} />
                  </div>
                </Field>
                <Field id="co-altPhone" label="رقم إضافي (اختياري)" error={errors.altPhone}>
                  <input id="co-altPhone" type="tel" inputMode="tel" dir="ltr" maxLength={16} value={form.altPhone} onChange={update('altPhone')}
                    aria-invalid={Boolean(errors.altPhone)} placeholder="01112345678" className={`${inputClass(errors.altPhone)} text-left`} />
                </Field>
              </div>
            </section>

            {/* Address */}
            <section className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-5">
                <MapPin className="w-5 h-5 text-pink-600" aria-hidden="true" />
                عنوان التوصيل
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field id="co-governorate" label="المحافظة" required error={errors.governorate}>
                  <select id="co-governorate" value={form.governorate} onChange={update('governorate')}
                    aria-invalid={Boolean(errors.governorate)} className={inputClass(errors.governorate)}>
                    <option value="">اختاري المحافظة</option>
                    {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </Field>
                <Field id="co-city" label="المدينة / المنطقة" required error={errors.city}>
                  <input id="co-city" type="text" autoComplete="address-level2" maxLength={60} value={form.city} onChange={update('city')}
                    aria-invalid={Boolean(errors.city)} placeholder="مثال: مدينة نصر" className={inputClass(errors.city)} />
                </Field>
                <div className="sm:col-span-2">
                  <Field id="co-address" label="العنوان بالتفصيل" required error={errors.address} hint="الشارع، رقم العمارة، الدور، الشقة، وأقرب علامة مميزة">
                    <textarea id="co-address" rows={3} autoComplete="street-address" maxLength={250} value={form.address} onChange={update('address')}
                      aria-invalid={Boolean(errors.address)} placeholder="مثال: 12 شارع عباس العقاد، عمارة 5، الدور 3، شقة 9، بجوار صيدلية..."
                      className={`${inputClass(errors.address)} resize-none`} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field id="co-notes" label="ملاحظات على الطلب (اختياري)">
                    <textarea id="co-notes" rows={2} maxLength={300} value={form.notes} onChange={update('notes')}
                      placeholder="مثال: الاتصال قبل الوصول، أو ميعاد مناسب للاستلام" className={`${inputClass(false)} resize-none`} />
                  </Field>
                </div>
              </div>
            </section>

            {/* Payment */}
            <section className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-gray-900 mb-4">
                <Banknote className="w-5 h-5 text-pink-600" aria-hidden="true" />
                طريقة الدفع
              </h2>
              <div className="flex flex-col gap-3" role="radiogroup" aria-label="طريقة الدفع">
                {ENABLED_PAYMENTS.map((option) => {
                  const checked = form.payment === option.key;
                  return (
                    <label key={option.key}
                      className={`flex items-center gap-3 border-2 rounded-xl p-4 cursor-pointer transition ${checked ? 'border-pink-500 bg-pink-50/50' : 'border-gray-200 hover:border-pink-200'}`}>
                      <input id={option.key === ENABLED_PAYMENTS[0].key ? 'co-payment' : undefined} type="radio" name="payment" value={option.key}
                        checked={checked} onChange={update('payment')} className="accent-pink-600 w-4 h-4" />
                      <span className="text-sm font-bold text-gray-900">{option.label}</span>
                      <span className="text-[11px] text-gray-500 mr-auto">{option.hint}</span>
                    </label>
                  );
                })}
              </div>
              {errors.payment && <p className="text-[11px] font-semibold text-red-500 mt-2" role="alert">{errors.payment}</p>}

              {manualPayment && (
                <div className="mt-4 rounded-xl border border-pink-100 bg-pink-50/40 p-4 flex flex-col gap-4">
                  <ol className="text-xs text-gray-700 leading-relaxed list-decimal pr-4 space-y-1">
                    <li>حوّلي <strong className="text-pink-700">{formatPrice(totals.total)}</strong> على {selectedPayment.accountLabel}:</li>
                  </ol>
                  <div className="flex items-center justify-between gap-3 bg-white rounded-xl border border-gray-200 px-4 py-3">
                    <span dir="ltr" className="text-lg font-black tracking-wider text-gray-900">{selectedPayment.account}</span>
                    <button type="button" onClick={copyAccount} aria-label="نسخ"
                      className="flex items-center gap-1 text-xs font-bold text-pink-700 hover:text-pink-800 cursor-pointer">
                      {copiedAccount ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                      {copiedAccount ? 'اتنسخ' : 'نسخ'}
                    </button>
                  </div>

                  <Field id="co-proof" label="صورة التحويل" required error={errors.proof} hint="JPG أو PNG أو WEBP، أقصى حجم 5 ميجا">
                    <label htmlFor="co-proof"
                      className={`flex items-center gap-3 rounded-xl border-2 border-dashed px-4 py-3 cursor-pointer transition ${errors.proof ? 'border-red-300 bg-red-50/40' : 'border-gray-300 bg-white hover:border-pink-300'}`}>
                      {proofFile ? <ImageIcon className="w-5 h-5 text-emerald-600" aria-hidden="true" /> : <Upload className="w-5 h-5 text-pink-600" aria-hidden="true" />}
                      <span className="text-xs font-semibold text-gray-700 truncate">{proofFile ? proofFile.name : 'اختاري صورة التحويل'}</span>
                    </label>
                    <input id="co-proof" type="file" accept={PROOF_TYPES.join(',')} onChange={pickProof} className="sr-only"
                      aria-invalid={Boolean(errors.proof)} aria-describedby={errors.proof ? 'co-proof-error' : undefined} />
                  </Field>

                  <Field id="co-paymentRef" label="رقم العملية (اختياري)" hint="بيظهر في رسالة التحويل، وبيسرّع المراجعة">
                    <input id="co-paymentRef" type="text" dir="ltr" maxLength={40} value={form.paymentRef} onChange={update('paymentRef')}
                      className={`${inputClass(false)} text-left`} />
                  </Field>

                  <p className="text-[11px] text-gray-600">
                    طلبك هيتأكد بعد ما فريقنا يراجع التحويل، وهنكلمك على رقمك.
                    {!ORDERS_API_READY && <> <strong>ابعتي صورة التحويل في نفس محادثة واتساب</strong> بعد رسالة الطلب.</>}
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-4">
            <div className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4">
                ملخص الطلب <span className="text-pink-600 text-sm">({count} قطعة)</span>
              </h2>

              <ul className="space-y-3 max-h-72 overflow-y-auto pl-1 mb-4">
                {items.map((item) => (
                  <li key={item.key} className="flex items-center gap-3">
                    <div className="relative w-14 h-14 flex-shrink-0 rounded-lg bg-gray-50 border border-gray-100 overflow-hidden">
                      <img src={getSafeImageUrl(item.image)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                      <span className="absolute -top-1 -left-1 bg-gray-800 text-white text-[10px] min-w-5 h-5 px-1 rounded-full flex items-center justify-center font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-gray-900 line-clamp-1">{item.title}</p>
                      <p className="text-[10px] text-gray-400" dir="ltr">ID: {item.productId ?? item.key}</p>
                    </div>
                    <span className="text-xs font-bold text-gray-900 whitespace-nowrap">{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <dl className="space-y-2.5 text-xs border-t border-gray-100 pt-4">
                <div className="flex justify-between text-gray-600">
                  <dt>المجموع الفرعي</dt>
                  <dd className="font-bold text-gray-900">{formatPrice(totals.subtotal)}</dd>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <dt>الخصم</dt>
                    <dd>-{formatPrice(totals.discount)}</dd>
                  </div>
                )}
                {coupon && (
                  <div className="flex justify-between gap-3 text-emerald-700">
                    <dt>كود الخصم <span dir="ltr" className="font-bold">{coupon}</span></dt>
                    <dd>يتحسب عند التأكيد</dd>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <dt>الشحن</dt>
                  <dd>{totals.shipping === 0 ? <span className="text-emerald-600 font-bold">مجاناً</span> : formatPrice(totals.shipping)}</dd>
                </div>
                <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between items-center text-base font-black text-gray-900">
                  <dt>الإجمالي</dt>
                  <dd className="text-xl text-pink-600">{formatPrice(totals.total)}</dd>
                </div>
              </dl>

              <label className="flex items-start gap-2 mt-5 text-[11px] text-gray-600 cursor-pointer">
                <input id="co-agreed" type="checkbox" checked={agreed}
                  onChange={(e) => { setAgreed(e.target.checked); setErrors((er) => ({ ...er, agreed: undefined })); }}
                  className="accent-pink-600 w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>
                  قرأت ووافقت على{' '}
                  <Link to="/terms" target="_blank" className="text-pink-600 font-bold underline">الشروط والأحكام</Link>
                  {' '}و{' '}
                  <Link to="/returnpolicy" target="_blank" className="text-pink-600 font-bold underline">سياسة الاسترجاع</Link>
                </span>
              </label>
              {errors.agreed && <p className="text-[11px] font-semibold text-red-500 mt-1" role="alert">{errors.agreed}</p>}

              {errors.submit && <p className="text-xs font-semibold text-red-500 mt-3" role="alert">{errors.submit}</p>}

              <button type="submit" disabled={submitting}
                className={`w-full ${ORDERS_API_READY ? 'bg-pink-600 hover:bg-pink-700' : 'bg-[#25D366] hover:bg-[#1ebe5a]'} disabled:opacity-60 disabled:cursor-wait text-white font-bold py-3.5 px-4 rounded-xl mt-5 transition-all shadow-md flex items-center justify-center gap-2`}>
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-hidden="true" />
                    <span>جاري تسجيل الطلب…</span>
                  </>
                ) : ORDERS_API_READY ? (
                  <>
                    <Lock className="w-5 h-5" aria-hidden="true" />
                    <span>تأكيد الطلب</span>
                  </>
                ) : (
                  <>
                    <WhatsAppIcon className="w-5 h-5" aria-hidden="true" />
                    <span>تأكيد الطلب وإرساله على واتساب</span>
                  </>
                )}
              </button>
              {!ORDERS_API_READY && (
                <p className="text-[10px] text-gray-400 text-center mt-2">
                  هيفتح واتساب برسالة فيها تفاصيل طلبك، اضغطي إرسال عشان يوصلنا فورًا
                </p>
              )}
            </div>

            <ul className="grid grid-cols-3 gap-2 text-center">
              {[
                { icon: Lock, text: 'بياناتك محمية' },
                { icon: Truck, text: 'توصيل لكل المحافظات' },
                { icon: ShieldCheck, text: 'منتجات أصلية 100%' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="bg-white/70 backdrop-blur rounded-xl p-3 border border-white/60">
                  <Icon className="w-5 h-5 text-pink-600 mx-auto mb-1" aria-hidden="true" />
                  <span className="text-[10px] font-semibold text-gray-700">{text}</span>
                </li>
              ))}
            </ul>
          </aside>
        </form>
      </div>
    </div>
  );
}
