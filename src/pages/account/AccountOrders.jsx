import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, Package, RotateCcw, MapPin, CreditCard } from 'lucide-react';
import { useAccount } from './accountContext';
import { card, SectionHeader, GhostButton, Skeleton } from '../../components/account/AccountUi';
import { useCart } from '../../context/cartContextValue';
import { listAccountOrders } from '../../services/account';
import { formatDate, statusInfo, PAYMENT_METHODS } from '../../lib/order';
import { PAYMENT_STATUSES } from '../../lib/payment';
import { formatPrice } from '../../lib/format';

const ACTIVE = new Set(['received', 'confirmed', 'preparing', 'shipped']);
const FILTERS = [
  { key: 'all', label: 'الكل', test: () => true },
  { key: 'active', label: 'جارية', test: (o) => ACTIVE.has(o.status) },
  { key: 'delivered', label: 'وصلت', test: (o) => o.status === 'delivered' },
  { key: 'cancelled', label: 'ملغية', test: (o) => o.status === 'cancelled' },
];

const STATUS_STYLE = {
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-gray-100 text-gray-600 border-gray-200',
  shipped: 'bg-sky-50 text-sky-700 border-sky-200',
};

function OrderCard({ order, onReorder }) {
  const [open, setOpen] = useState(false);
  const status = statusInfo(order.status);
  const pieces = order.items.reduce((s, i) => s + i.quantity, 0);
  const detailsId = `order-${order.number}`;
  const c = order.customer;

  return (
    <article className={`${card} overflow-hidden`}>
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div>
            <p className="text-sm font-black text-gray-900" dir="ltr" style={{ textAlign: 'right' }}>{order.number}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              {formatDate(order.createdAt)} · {pieces} قطعة
            </p>
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${STATUS_STYLE[order.status] || 'bg-pink-50 text-pink-700 border-pink-200'}`}>
            {status.label}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex gap-2 flex-1 min-w-0 overflow-hidden">
            {order.items.slice(0, 4).map((i) => (
              <img key={i.key} src={i.image} alt={i.title} loading="lazy" className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 object-contain shrink-0" />
            ))}
            {order.items.length > 4 && (
              <span className="w-14 h-14 rounded-xl bg-gray-100 text-xs font-bold text-gray-600 flex items-center justify-center shrink-0">
                +{order.items.length - 4}
              </span>
            )}
          </div>
          <span className="text-left shrink-0">
            <span className="block text-[11px] text-gray-500">الإجمالي</span>
            <span className="block text-base font-black text-pink-600">{formatPrice(order.totals.total)}</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          <GhostButton onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={detailsId}>
            التفاصيل
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </GhostButton>
          <GhostButton onClick={() => onReorder(order)}>
            <RotateCcw className="w-4 h-4" aria-hidden="true" /> اطلبي تاني
          </GhostButton>
          {!order.sample && order.status !== 'cancelled' && (
            <Link to={`/order/${order.number}`} className="inline-flex items-center min-h-10 px-4 rounded-xl text-sm font-bold text-gray-600 hover:text-pink-600">
              تتبع الطلب
            </Link>
          )}
        </div>
      </div>

      {open && (
        <div id={detailsId} className="border-t border-gray-100 bg-gray-50/60 p-4 sm:p-5 space-y-4 text-sm">
          <ul className="space-y-2">
            {order.items.map((i) => (
              <li key={i.key} className="flex items-center gap-3">
                <img src={i.image} alt="" loading="lazy" className="w-11 h-11 rounded-lg bg-white border border-gray-100 object-contain shrink-0" />
                <Link to={`/product/${encodeURIComponent(String(i.productId))}`} className="flex-1 min-w-0 font-bold text-gray-800 hover:text-pink-600 truncate">
                  {i.title}
                </Link>
                <span className="text-xs text-gray-500 shrink-0">× {i.quantity}</span>
                <span className="font-bold text-gray-900 shrink-0 w-24 text-left">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-white border border-gray-100 p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-gray-500 mb-1">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> التوصيل إلى
              </p>
              <p className="text-gray-800 leading-relaxed">
                {c.name} · {c.governorate}، {c.city}
                <span className="block text-xs text-gray-500">{c.address}</span>
              </p>
            </div>
            <div className="rounded-xl bg-white border border-gray-100 p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-gray-500 mb-1">
                <CreditCard className="w-3.5 h-3.5" aria-hidden="true" /> الدفع
              </p>
              <p className="text-gray-800">{PAYMENT_METHODS[order.payment.method] || order.payment.method}</p>
              <p className="text-xs text-gray-500">{PAYMENT_STATUSES[order.payment.status] || ''}</p>
            </div>
          </div>

          <dl className="rounded-xl bg-white border border-gray-100 p-3 space-y-1.5">
            <div className="flex justify-between"><dt className="text-gray-500">المنتجات</dt><dd>{formatPrice(order.totals.subtotal)}</dd></div>
            {order.totals.discount > 0 && (
              <div className="flex justify-between text-emerald-700"><dt>الخصم</dt><dd>- {formatPrice(order.totals.discount)}</dd></div>
            )}
            <div className="flex justify-between"><dt className="text-gray-500">الشحن</dt><dd>{order.totals.shipping ? formatPrice(order.totals.shipping) : 'مجاناً'}</dd></div>
            <div className="flex justify-between font-black text-gray-900 border-t border-gray-100 pt-1.5"><dt>الإجمالي</dt><dd>{formatPrice(order.totals.total)}</dd></div>
          </dl>
        </div>
      )}
    </article>
  );
}

export default function AccountOrders() {
  const { account, loading } = useAccount();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('all');
  const signedIn = Boolean(account);

  useEffect(() => {
    if (loading) return undefined;
    let alive = true;
    listAccountOrders({ signedIn })
      .then((list) => alive && setOrders(list))
      .catch(() => alive && setOrders([]));
    return () => {
      alive = false;
    };
  }, [loading, signedIn]);

  // Puts the same products back in the cart. Prices shown there are for display; the server prices the order.
  const reorder = (order) => {
    order.items.forEach((i) =>
      addItem({ key: i.key, productId: i.productId, title: i.title, brand: i.brand, image: i.image, price: i.price }, i.quantity),
    );
    navigate('/cart');
  };

  const active = FILTERS.find((f) => f.key === filter);
  const shown = (orders || []).filter(active.test);

  return (
    <div>
      <SectionHeader
        title="طلباتي"
        description={signedIn ? 'كل طلباتك، من الأحدث للأقدم.' : 'الطلبات اللي اتعملت من الجهاز ده. سجّلي دخولك عشان تشوفيها من أي جهاز.'}
      />

      <div role="group" aria-label="تصفية الطلبات" className="flex gap-2 overflow-x-auto pb-1 mb-4">
        {FILTERS.map((f) => {
          const count = (orders || []).filter(f.test).length;
          return (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`shrink-0 min-h-10 px-4 rounded-full text-sm font-bold border transition cursor-pointer ${
                filter === f.key ? 'bg-pink-600 text-white border-pink-600' : 'bg-white/90 text-gray-700 border-white hover:border-pink-200'
              }`}
            >
              {f.label} {orders && <span className="opacity-75">({count})</span>}
            </button>
          );
        })}
      </div>

      {orders === null ? (
        <Skeleton rows={2} />
      ) : shown.length === 0 ? (
        <div className={`${card} p-10 text-center`}>
          <Package className="w-10 h-10 text-gray-300 mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm text-gray-600">{orders.length ? 'مفيش طلبات في القسم ده.' : 'لسه معملتيش طلبات.'}</p>
          {!orders.length && <Link to="/all-products" className="btn btn-primary mt-4 inline-flex text-sm">ابدئي التسوق</Link>}
        </div>
      ) : (
        <div className="space-y-4">
          {shown.map((o) => (
            <OrderCard key={o.number} order={o} onReorder={reorder} />
          ))}
        </div>
      )}
    </div>
  );
}
