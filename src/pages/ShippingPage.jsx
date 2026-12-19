import { Link } from 'react-router-dom';
import { Truck, Clock, MapPin, Banknote, PackageSearch, RotateCcw, Gift } from 'lucide-react';
import Seo from '../components/Seo';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '../context/cartContextValue';
import { GOVERNORATES } from '../lib/order';
import { ENABLED_PAYMENTS } from '../lib/payment';
import { formatPrice } from '../lib/format';

// Delivery times as the store states them in the FAQ. When the backend has shipping zones,
// these come from the server (GET /api/v1/shipping/zones) and this list goes away.
const DELIVERY_TIMES = [
  { area: 'القاهرة والجيزة', time: 'من 24 إلى 48 ساعة' },
  { area: 'باقي المحافظات', time: 'من 2 إلى 4 أيام عمل' },
];

const card = 'rounded-2xl bg-white/80 border border-white/70 p-5 sm:p-6';

function Heading({ Icon, children, id }) {
  return (
    <h2 id={id} className="scroll-mt-28 flex items-center gap-2 text-lg font-bold text-gray-900 mb-3">
      <Icon className="w-5 h-5 text-pink-600" aria-hidden="true" />
      {children}
    </h2>
  );
}

export default function ShippingPage() {
  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-screen py-10 px-4 md:px-8 text-right" dir="rtl">
      <Seo
        title="الشحن والتوصيل"
        description={`مكه ستور بيوصّل لكل محافظات مصر: مواعيد التوصيل، مصاريف الشحن ${formatPrice(SHIPPING_FEE)}، وشحن مجاني للطلبات فوق ${formatPrice(FREE_SHIPPING_THRESHOLD)}، والدفع عند الاستلام.`}
        path="/shipping"
      />
      <div className="max-w-4xl mx-auto bg-white/60 rounded-3xl shadow-md p-6 md:p-10 border border-gray-100 space-y-6">
        <header className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-100 text-pink-600 rounded-full mb-4">
            <Truck className="w-8 h-8" aria-hidden="true" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">الشحن والتوصيل</h1>
          <p className="text-gray-600 mt-3 max-w-2xl mx-auto">
            بنوصّل طلبك لحد باب البيت في أي محافظة في مصر، وتدفعي لما تستلمي.
          </p>
        </header>

        <section className={card} aria-labelledby="ship-times">
          <Heading Icon={Clock} id="ship-times">مدة التوصيل</Heading>
          <ul className="divide-y divide-gray-100">
            {DELIVERY_TIMES.map((d) => (
              <li key={d.area} className="flex justify-between gap-4 py-2.5 text-sm">
                <span className="text-gray-700">{d.area}</span>
                <span className="font-bold text-gray-900">{d.time}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={card} aria-labelledby="ship-fees">
          <Heading Icon={Gift} id="ship-fees">مصاريف الشحن</Heading>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-gray-600">مصاريف الشحن لأي محافظة</p>
              <p className="text-xl font-black text-gray-900 mt-1">{formatPrice(SHIPPING_FEE)}</p>
            </div>
            <div className="rounded-xl bg-pink-50 p-4">
              <p className="text-gray-600">شحن مجاني للطلبات فوق</p>
              <p className="text-xl font-black text-pink-600 mt-1">{formatPrice(FREE_SHIPPING_THRESHOLD)}</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">المصاريف النهائية بتظهرلك في السلة قبل ما تأكدي الطلب.</p>
        </section>

        <section className={card} aria-labelledby="payment">
          <Heading Icon={Banknote} id="payment">طرق الدفع</Heading>
          <ul className="text-sm text-gray-700 space-y-2">
            {ENABLED_PAYMENTS.map((m) => (
              <li key={m.key} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-pink-600" aria-hidden="true" />
                {m.manual
                  ? `${m.label}: حوّلي المبلغ وارفعي صورة التحويل وانتي بتطلبي، وطلبك يتأكد بعد مراجعة التحويل.`
                  : `${m.label}: تدفعي كاش للمندوب لما الطلب يوصلك.`}
              </li>
            ))}
          </ul>
        </section>

        <section className={card} aria-labelledby="ship-areas">
          <Heading Icon={MapPin} id="ship-areas">المحافظات اللي بنوصلها</Heading>
          <ul className="flex flex-wrap gap-2">
            {GOVERNORATES.map((g) => (
              <li key={g} className="text-xs font-semibold text-gray-700 bg-white border border-gray-200 rounded-full px-3 py-1.5">
                {g}
              </li>
            ))}
          </ul>
        </section>

        <div className="grid sm:grid-cols-2 gap-3">
          <Link to="/track-order" className={`${card} flex items-center gap-3 hover:bg-white transition`}>
            <PackageSearch className="w-6 h-6 text-pink-600 flex-shrink-0" aria-hidden="true" />
            <span>
              <span className="block font-bold text-gray-900">تتبعي طلبك</span>
              <span className="text-xs text-gray-500">برقم الطلب ورقم موبايلك</span>
            </span>
          </Link>
          <Link to="/returnpolicy" className={`${card} flex items-center gap-3 hover:bg-white transition`}>
            <RotateCcw className="w-6 h-6 text-pink-600 flex-shrink-0" aria-hidden="true" />
            <span>
              <span className="block font-bold text-gray-900">الاستبدال والمرتجعات</span>
              <span className="text-xs text-gray-500">الشروط والمدة المسموح بيها</span>
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
