import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Gift, Heart, ChevronLeft, CalendarHeart, AlertTriangle, PackageSearch, UserRound } from 'lucide-react';
import { useAccount } from './accountContext';
import AccountNav from '../../components/account/AccountNav';
import { card, Panel } from '../../components/account/AccountUi';
import { useWishlist } from '../../context/wishlistContextValue';
import { listAccountOrders } from '../../services/account';
import { formatDate, statusInfo } from '../../lib/order';
import { formatPrice } from '../../lib/format';

function Stat({ to, Icon, value, label }) {
  return (
    <Link to={to} className={`${card} p-4 flex flex-col gap-2 hover:bg-white transition group`}>
      <span className="w-9 h-9 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center">
        <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
      </span>
      <span className="text-xl font-black text-gray-900 tabular-nums">{value}</span>
      <span className="text-xs font-bold text-gray-500 group-hover:text-pink-600">{label}</span>
    </Link>
  );
}

function GuestHome() {
  return (
    <div className="space-y-5">
      <section className={`${card} p-6 sm:p-8 text-center`}>
        <span className="w-14 h-14 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center mx-auto mb-4">
          <UserRound className="w-7 h-7" aria-hidden="true" />
        </span>
        <h1 className="text-xl sm:text-2xl font-black text-gray-900">حسابي</h1>
        <p className="text-sm text-gray-600 mt-2 max-w-md mx-auto leading-relaxed">
          سجّلي دخولك عشان تشوفي طلباتك من أي جهاز، تحفظي عناوينك، وتجمعي نقاط المكافآت.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-5">
          <Link to="/login" state={{ from: '/account' }} className="btn btn-primary text-sm">تسجيل الدخول</Link>
          <Link to="/register" state={{ from: '/account' }} className="inline-flex items-center text-sm font-bold py-2.5 px-5 rounded-xl border border-pink-200 text-pink-700 bg-white hover:bg-pink-50 transition">
            حساب جديد
          </Link>
        </div>
      </section>
      <Panel>
        <AccountNav signedIn={false} variant="list" hideOverview />
        <Link to="/track-order" className="flex items-center gap-3 py-3.5 px-1 text-sm font-bold text-gray-800 hover:text-pink-600 border-t border-gray-100">
          <PackageSearch className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="flex-1">تتبع طلب برقمه</span>
          <ChevronLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />
        </Link>
      </Panel>
    </div>
  );
}

export default function AccountOverview() {
  const { account, loading, signOut } = useAccount();
  const { count: wishlistCount } = useWishlist();
  const [orders, setOrders] = useState(null);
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

  if (loading) return <div className={`${card} h-64 animate-pulse`} aria-hidden="true" />;
  if (!account) return <GuestHome />;

  const firstName = account.name.split(' ')[0];
  const latest = orders?.[0];
  const latestStatus = latest ? statusInfo(latest.status) : null;
  const memberSince = account.createdAt ? new Date(account.createdAt).toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' }) : '';

  return (
    <div className="space-y-5">
      <header className={`${card} p-5 sm:p-6 flex items-center gap-4`}>
        <span className="w-14 h-14 rounded-full bg-pink-600 text-white text-2xl font-black flex items-center justify-center shrink-0" aria-hidden="true">
          {firstName.charAt(0)}
        </span>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-black text-gray-900">أهلًا {firstName}</h1>
          {memberSince && <p className="text-xs text-gray-500 mt-1">عضوة في مكه ستور من {memberSince}</p>}
        </div>
      </header>

      {account.deletionScheduledAt && (
        <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="flex-1">
            حسابك هيتمسح يوم {formatDate(account.deletionScheduledAt)}.{' '}
            <Link to="/account/security" className="font-bold underline">إلغاء المسح</Link>
          </p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3">
        <Stat to="/account/orders" Icon={Package} value={orders ? orders.length : '…'} label="طلباتي" />
        <Stat to="/rewards" Icon={Gift} value={account.points} label="نقطة مكافآت" />
        <Stat to="/wishlist" Icon={Heart} value={wishlistCount} label="في المفضلة" />
      </div>

      <Panel title="آخر طلب" titleId="latest-order">
        {orders === null ? (
          <div className="h-16 rounded-xl bg-gray-100 animate-pulse" aria-hidden="true" />
        ) : latest ? (
          <Link to="/account/orders" className="flex items-center gap-3 rounded-xl hover:bg-gray-50 transition -mx-2 px-2 py-1">
            <span className="flex -space-x-3 space-x-reverse shrink-0">
              {latest.items.slice(0, 3).map((i) => (
                <img key={i.key} src={i.image} alt="" loading="lazy" className="w-12 h-12 rounded-xl border-2 border-white bg-gray-50 object-contain" />
              ))}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-bold text-gray-900">{latestStatus.label}</span>
              <span className="block text-xs text-gray-500 truncate">
                {formatDate(latest.createdAt)} · {formatPrice(latest.totals.total)}
              </span>
            </span>
            <ChevronLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />
          </Link>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-gray-600">لسه معملتيش طلبات.</p>
            <Link to="/all-products" className="btn btn-primary mt-3 inline-flex text-sm">ابدئي التسوق</Link>
          </div>
        )}
      </Panel>

      {!account.birthday && (
        <Link to="/account/profile" className={`${card} p-4 flex items-center gap-3 hover:bg-white transition`}>
          <CalendarHeart className="w-6 h-6 text-pink-600 shrink-0" aria-hidden="true" />
          <span className="flex-1 text-sm">
            <span className="block font-bold text-gray-900">ضيفي تاريخ ميلادك</span>
            <span className="block text-xs text-gray-500">عشان نفاجئك بهدية في عيد ميلادك</span>
          </span>
          <ChevronLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />
        </Link>
      )}

      {/* Phones: the account menu lives here (desktop has the sidebar) */}
      <Panel className="lg:hidden">
        <AccountNav signedIn variant="list" hideOverview onSignOut={signOut} />
      </Panel>
    </div>
  );
}
