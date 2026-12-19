import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, UserRound, MapPin, Heart, Gift, Bell, ShieldCheck, LogOut, ChevronLeft } from 'lucide-react';
import { useWishlist } from '../../context/wishlistContextValue';

// `auth`: needs a signed-in customer (hidden for guests)
const NAV = [
  { to: '/account', end: true, label: 'نظرة عامة', Icon: LayoutDashboard },
  { to: '/account/orders', label: 'طلباتي', Icon: Package },
  { to: '/account/profile', label: 'بياناتي', Icon: UserRound, auth: true },
  { to: '/account/addresses', label: 'عناويني', Icon: MapPin, auth: true },
  { to: '/wishlist', label: 'المفضلة', Icon: Heart, wishlist: true },
  { to: '/rewards', label: 'المكافآت', Icon: Gift },
  { to: '/account/preferences', label: 'الإشعارات', Icon: Bell, auth: true },
  { to: '/account/security', label: 'الأمان والخصوصية', Icon: ShieldCheck, auth: true },
];

/**
 * The account menu. `variant="side"`: the desktop sidebar. `variant="list"`: the phone menu
 * on the account home (big rows with an arrow, like store apps).
 */
export default function AccountNav({ signedIn, onSignOut, variant = 'side', hideOverview = false }) {
  const { count: wishlistCount } = useWishlist();
  const items = NAV.filter((i) => (signedIn || !i.auth) && !(hideOverview && i.end));
  const list = variant === 'list';

  return (
    <nav aria-label="قائمة حسابي">
      <ul className={list ? 'divide-y divide-gray-100' : 'space-y-1'}>
        {items.map(({ to, end, label, Icon, wishlist }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                list
                  ? 'flex items-center gap-3 py-3.5 px-1 text-sm font-bold text-gray-800 hover:text-pink-600'
                  : `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition ${
                      isActive ? 'bg-pink-50 text-pink-700' : 'text-gray-700 hover:bg-gray-50 hover:text-pink-600'
                    }`
              }
            >
              <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {wishlist && wishlistCount > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-pink-600 text-white text-[11px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
              {list && <ChevronLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />}
            </NavLink>
          </li>
        ))}
        {signedIn && (
          <li>
            <button
              type="button"
              onClick={onSignOut}
              className={
                list
                  ? 'w-full flex items-center gap-3 py-3.5 px-1 text-sm font-bold text-red-600 cursor-pointer'
                  : 'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-gray-600 hover:bg-red-50 hover:text-red-600 transition cursor-pointer'
              }
            >
              <LogOut className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              تسجيل الخروج
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
