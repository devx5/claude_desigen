import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2, Copy, Check, Printer, Package, ClipboardCheck, PackageOpen, Truck, Home, XCircle, ShoppingBag, Search,
} from 'lucide-react';
import Seo from '../components/Seo';
import { WhatsAppIcon } from '../components/ui/SocialIcons';
import { formatPrice } from '../lib/format';
import { getSafeImageUrl } from '../lib/safeImageUrl';
import {
  ORDER_STATUSES, PAYMENT_METHODS, STORE_WHATSAPP, statusInfo, formatDate, buildWhatsAppMessage, whatsAppLink,
} from '../lib/order';
import { getOrder, ORDERS_API_READY } from '../services/orders';
import { PAYMENT_STATUSES, isManualPayment } from '../lib/payment';

const STATUS_ICONS = {
  received: ClipboardCheck,
  confirmed: CheckCircle2,
  preparing: PackageOpen,
  shipped: Truck,
  delivered: Home,
};

function StatusTimeline({ order }) {
  if (order.status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl p-4">
        <XCircle className="w-6 h-6 text-red-500" aria-hidden="true" />
        <div>
          <p className="font-bold text-red-700 text-sm">{statusInfo('cancelled').label}</p>
          <p className="text-xs text-red-600/80">{statusInfo('cancelled').hint}</p>
        </div>
      </div>
    );
  }

  const current = Math.max(0, ORDER_STATUSES.findIndex((s) => s.key === order.status));
  const reachedAt = Object.fromEntries((order.statusHistory || []).map((h) => [h.status, h.at]));

  return (
    <ol className="relative">
      {ORDER_STATUSES.map((step, i) => {
        const done = i <= current;
        const isCurrent = i === current;
        const Icon = STATUS_ICONS[step.key] || Package;
        return (
          <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0" aria-current={isCurrent ? 'step' : undefined}>
            {i < ORDER_STATUSES.length - 1 && (
              <span aria-hidden="true"
                className={`absolute top-10 right-[19px] w-0.5 h-[calc(100%-2.5rem)] ${i < current ? 'bg-pink-500' : 'bg-gray-200'}`} />
            )}
            <span className={`relative z-10 w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center border-2 transition ${
              done ? 'bg-pink-600 border-pink-600 text-white' : 'bg-white border-gray-200 text-gray-300'
            } ${isCurrent ? 'ring-4 ring-pink-100' : ''}`}>
              <Icon className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="pt-1.5">
              <p className={`text-sm font-bold ${done ? 'text-gray-900' : 'text-gray-400'}`}>
                {step.label}
                {isCurrent && <span className="mr-2 text-[10px] font-bold bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full">الحالة الحالية</span>}
              </p>
              <p className={`text-xs mt-0.5 ${done ? 'text-gray-500' : 'text-gray-300'}`}>{step.hint}</p>
              {reachedAt[step.key] && <p className="text-[10px] text-gray-400 mt-1">{formatDate(reachedAt[step.key])}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderPage() {
  const { number } = useParams();
  const location = useLocation();
  const justPlaced = Boolean(location.state?.justPlaced);

  const [order, setOrder] = useState(undefined); // undefined = loading, null = not found
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    getOrder(number).then((o) => alive && setOrder(o));
    return () => { alive = false; };
  }, [number]);

  if (order === undefined) {
    return <div className="min-h-[60vh] flex items-center justify-center"><span className="w-10 h-10 rounded-full border-4 border-brand-200 border-t-pink-600 animate-spin" /></div>;
  }

  if (!order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center" dir="rtl">
        <Seo title="الطلب غير موجود" noindex />
        <div className="w-20 h-20 bg-pink-50 text-pink-600 rounded-full flex items-center justify-center mx-auto mb-5">
          <Search className="w-9 h-9" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-black text-gray-900 mb-2">مش لاقيين الطلب ده</h1>
        <p className="text-sm text-gray-500 mb-6">
          اتأكدي من رقم الطلب، أو تواصلي معانا على واتساب برقم الطلب وهنساعدك فورًا.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/track-order" className="bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-6 rounded-xl transition">تتبع طلب آخر</Link>
          <a href={`https://wa.me/${STORE_WHATSAPP}`} target="_blank" rel="noopener noreferrer"
            className="bg-[#25D366] hover:bg-[#1ebe5a] text-white font-bold py-3 px-6 rounded-xl transition flex items-center gap-2">
            <WhatsAppIcon className="w-5 h-5" aria-hidden="true" /> كلمينا
          </a>
        </div>
      </div>
    );
  }

  const { customer, totals } = order;
  const payment = order.payment || { method: customer.payment || 'cod', status: 'cod' };
  const manualPaid = isManualPayment(payment.method);
  const pieces = order.items.reduce((s, i) => s + i.quantity, 0);
  const resendLink = whatsAppLink(buildWhatsAppMessage(order, `${window.location.origin}/order/${order.number}`));

  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-screen py-8 print:bg-none print:py-0" dir="rtl">
      <Seo title={`طلب ${order.number}`} noindex />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Success header */}
        {justPlaced && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-emerald-100 shadow-sm text-center mb-6 print:hidden">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-black text-gray-900 mb-2">شكرًا يا {customer.name.split(' ')[0]}! طلبك اتسجل 🎉</h1>
            {ORDERS_API_READY ? (
              <p className="text-sm text-gray-600 max-w-xl mx-auto">
                وصلنا طلبك، وهنكلمك على <span dir="ltr" className="font-bold">{customer.phone}</span> لتأكيده.
                {manualPaid && ' هنراجع التحويل ونأكدلك الدفع.'}
              </p>
            ) : (
              <p className="text-sm text-gray-600 max-w-xl mx-auto">
                فتحنالك واتساب برسالة فيها كل تفاصيل الطلب. <strong>اضغطي "إرسال"</strong> عشان يوصلنا
                {manualPaid && <>، و<strong>ابعتي صورة التحويل</strong> في نفس المحادثة</>}، وهنكلمك على{' '}
                <span dir="ltr" className="font-bold">{customer.phone}</span> لتأكيد الطلب.
              </p>
            )}
            <a href={resendLink} target="_blank" rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 mt-5 font-bold py-3 px-6 rounded-xl transition ${ORDERS_API_READY ? 'text-[#1a9e4b] bg-white border-2 border-[#25D366] hover:bg-emerald-50' : 'bg-[#25D366] hover:bg-[#1ebe5a] text-white shadow-md'}`}>
              <WhatsAppIcon className="w-5 h-5" aria-hidden="true" />
              {ORDERS_API_READY
                ? 'ابعتي ملخص الطلب على واتساب'
                : location.state?.whatsappOpened ? 'واتساب مفتحش؟ ابعتي الطلب من هنا' : 'ابعتي الطلب على واتساب'}
            </a>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Receipt */}
          <article className="lg:col-span-8 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden print:shadow-none print:border-0 print:col-span-12" aria-label="إيصال الطلب">
            <header className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6 border-b border-dashed border-gray-200 bg-gray-50/60">
              <div>
                <p className="text-[11px] font-bold text-gray-400 uppercase">إيصال الطلب</p>
                {!justPlaced && <h1 className="sr-only">تفاصيل الطلب</h1>}
                <div className="flex items-center gap-2 mt-1">
                  <span dir="ltr" className="text-lg sm:text-xl font-black text-gray-900 tracking-wide">{order.number}</span>
                  <button type="button" onClick={copyNumber} aria-label="نسخ رقم الطلب"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-pink-600 hover:bg-pink-50 transition print:hidden">
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">{formatDate(order.createdAt)}</p>
              </div>
              <div className="text-left">
                <p className="text-sm font-black text-gray-900">مكه ستور</p>
                <p className="text-[11px] text-gray-500" dir="ltr">+{STORE_WHATSAPP}</p>
                <span className="inline-block mt-2 text-[11px] font-bold bg-pink-100 text-pink-700 px-2.5 py-1 rounded-full">
                  {statusInfo(order.status).label}
                </span>
              </div>
            </header>

            {/* Customer */}
            <div className="grid sm:grid-cols-2 gap-4 p-5 sm:p-6 border-b border-gray-100 text-sm">
              <div>
                <p className="text-[11px] font-bold text-gray-400 mb-1.5">بيانات العميل</p>
                <p className="font-bold text-gray-900">{customer.name}</p>
                <p className="text-gray-600" dir="ltr" style={{ textAlign: 'right' }}>{customer.phone}</p>
                {customer.altPhone && <p className="text-gray-600" dir="ltr" style={{ textAlign: 'right' }}>{customer.altPhone}</p>}
              </div>
              <div>
                <p className="text-[11px] font-bold text-gray-400 mb-1.5">عنوان التوصيل</p>
                <p className="font-bold text-gray-900">{customer.governorate} - {customer.city}</p>
                <p className="text-gray-600 leading-relaxed">{customer.address}</p>
                {customer.notes && <p className="text-xs text-gray-500 mt-1">ملاحظات: {customer.notes}</p>}
              </div>
            </div>

            {/* Items */}
            <div className="p-5 sm:p-6">
              <p className="text-[11px] font-bold text-gray-400 mb-3">المنتجات ({pieces} قطعة)</p>
              <ul className="divide-y divide-gray-100">
                {order.items.map((item) => (
                  <li key={item.key} className="flex items-center gap-3 py-3">
                    <img src={getSafeImageUrl(item.image)} alt="" loading="lazy"
                      className="w-14 h-14 rounded-lg object-cover bg-gray-50 border border-gray-100 flex-shrink-0 print:w-10 print:h-10" />
                    <div className="flex-1 min-w-0">
                      {item.productId != null ? (
                        <Link to={`/product/${item.productId}`} className="text-sm font-bold text-gray-900 line-clamp-1 hover:text-pink-600">{item.title}</Link>
                      ) : (
                        <p className="text-sm font-bold text-gray-900 line-clamp-1">{item.title}</p>
                      )}
                      <p className="text-[11px] text-gray-400">
                        <span dir="ltr">ID: {item.productId ?? item.key}</span>
                        {item.brand && <> · {item.brand}</>}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{item.quantity} × {formatPrice(item.price)}</p>
                    </div>
                    <span className="text-sm font-black text-gray-900 whitespace-nowrap">{formatPrice(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 pt-4 border-t border-dashed border-gray-200 space-y-2 text-sm max-w-xs mr-auto">
                <div className="flex justify-between text-gray-600"><dt>المجموع الفرعي</dt><dd>{formatPrice(totals.subtotal)}</dd></div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600"><dt>الخصم</dt><dd>-{formatPrice(totals.discount)}</dd></div>
                )}
                {order.coupon && (
                  <div className="flex justify-between gap-3 text-emerald-700 text-xs">
                    <dt>كود الخصم <span dir="ltr" className="font-bold">{order.coupon}</span></dt>
                    <dd>يتحسب عند التأكيد</dd>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <dt>الشحن</dt><dd>{totals.shipping === 0 ? 'مجاني' : formatPrice(totals.shipping)}</dd>
                </div>
                <div className="flex justify-between font-black text-gray-900 text-base pt-2 border-t border-gray-200">
                  <dt>الإجمالي</dt><dd className="text-pink-600">{formatPrice(totals.total)}</dd>
                </div>
                <div className="flex justify-between text-xs text-gray-500"><dt>طريقة الدفع</dt><dd>{PAYMENT_METHODS[payment.method] || PAYMENT_METHODS.cod}</dd></div>
                {manualPaid && (
                  <div className="flex justify-between text-xs">
                    <dt className="text-gray-500">حالة الدفع</dt>
                    <dd className={payment.status === 'paid' ? 'text-emerald-600 font-bold' : 'text-amber-600 font-bold'}>
                      {PAYMENT_STATUSES[payment.status] || PAYMENT_STATUSES.pending_verification}
                    </dd>
                  </div>
                )}
                {manualPaid && payment.reference && (
                  <div className="flex justify-between text-xs text-gray-500"><dt>رقم العملية</dt><dd dir="ltr">{payment.reference}</dd></div>
                )}
              </dl>

              <p className="text-[10px] text-gray-400 mt-6 text-center">
                الأسعار نهائية بعد تأكيد الطلب من فريق مكه ستور. احتفظي برقم الطلب لأي استفسار.
              </p>
            </div>
          </article>

          {/* Tracking + actions */}
          <aside className="lg:col-span-4 flex flex-col gap-4 print:hidden">
            <section className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm">
              <h2 className="text-base font-bold text-gray-900 mb-5">تتبع الطلب</h2>
              <StatusTimeline order={order} />
            </section>

            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm grid grid-cols-2 gap-2">
              <button type="button" onClick={() => window.print()}
                className="flex items-center justify-center gap-1.5 text-xs font-bold text-gray-700 bg-gray-50 hover:bg-gray-100 rounded-xl py-3 transition">
                <Printer className="w-4 h-4" aria-hidden="true" /> طباعة / PDF
              </button>
              <a href={`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(`استفسار عن الطلب رقم ${order.number}`)}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-[#25D366] hover:bg-[#1ebe5a] rounded-xl py-3 transition">
                <WhatsAppIcon className="w-4 h-4" aria-hidden="true" /> استفسار
              </a>
              <Link to="/all-products"
                className="col-span-2 flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-pink-600 hover:bg-pink-700 rounded-xl py-3 transition">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" /> كملي تسوق
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
