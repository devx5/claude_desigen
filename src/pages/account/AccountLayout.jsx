import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Seo from '../../components/Seo';
import AccountNav from '../../components/account/AccountNav';
import { card } from '../../components/account/AccountUi';
import { useAuth } from '../../context/authContextValue';
import { ACCOUNT_API_READY, ACCOUNT_PREVIEW, getProfile, normalizeMe } from '../../services/account';

/**
 * Frame of every /account page: sidebar on desktop, the page on the side.
 * On phones the menu is a list on the account home and each section opens as its own page.
 * The customer's data comes from the server (session cookie); nothing personal is kept in the browser.
 */
export default function AccountLayout() {
  const { user: authUser, ready: authReady, setUser, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [previewSignedOut, setPreviewSignedOut] = useState(false);
  const [loaded, setLoaded] = useState({ done: false, me: null });

  // Full profile from the server when signed in (or the dev sample while nothing is connected)
  const needsFetch = authReady && ((authUser && ACCOUNT_API_READY) || (!authUser && ACCOUNT_PREVIEW && !previewSignedOut));

  useEffect(() => {
    if (!needsFetch) return undefined;
    let alive = true;
    getProfile()
      .then((me) => alive && setLoaded({ done: true, me }))
      .catch(() => alive && setLoaded({ done: true, me: null }));
    return () => {
      alive = false;
    };
  }, [needsFetch]);

  const base = useMemo(() => (authUser ? normalizeMe(authUser) : null), [authUser]);
  let account;
  if (!authReady) account = undefined;
  else if (needsFetch) account = loaded.done ? loaded.me ?? base : undefined;
  else if (previewSignedOut) account = null;
  else account = loaded.me && authUser ? loaded.me : base;

  const preview = ACCOUNT_PREVIEW && !authUser && Boolean(account);

  const updateAccount = useCallback(
    (me) => {
      setLoaded({ done: true, me });
      if (authUser) setUser({ ...authUser, name: me.name, phone: me.phone, email: me.email });
    },
    [authUser, setUser],
  );

  const handleSignOut = useCallback(async () => {
    if (preview) {
      setPreviewSignedOut(true);
    } else {
      await signOut();
    }
    navigate('/', { replace: true });
  }, [preview, signOut, navigate]);

  // Old links (/account#orders) open the orders page
  if (location.pathname === '/account' && location.hash === '#orders') return <Navigate to="/account/orders" replace />;

  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-screen py-8 sm:py-10 px-4" dir="rtl">
      <Seo title="حسابي" path={location.pathname} noindex />
      <div className="max-w-6xl mx-auto">
        {preview && (
          <p className="mb-4 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">
            وضع المعاينة (development فقط): ده حساب تجريبي عشان تشوف شكل الصفحات. أي تعديل بيتحفظ لحد ما تعمل refresh، وما بيوصلش لأي سيرفر.
          </p>
        )}

        <div className="lg:grid lg:grid-cols-[260px_1fr] lg:gap-6 items-start">
          <aside className={`hidden lg:block ${card} p-4 sticky top-28`}>
            {account && (
              <div className="flex items-center gap-3 px-2 pb-4 mb-3 border-b border-gray-100">
                <span className="w-11 h-11 rounded-full bg-pink-600 text-white text-lg font-black flex items-center justify-center shrink-0" aria-hidden="true">
                  {(account.name || '؟').trim().charAt(0)}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-black text-gray-900 truncate">{account.name}</span>
                  <span className="block text-xs text-gray-500 truncate" dir="ltr" style={{ textAlign: 'right' }}>
                    {account.phone || account.email}
                  </span>
                </span>
              </div>
            )}
            <AccountNav signedIn={Boolean(account)} onSignOut={handleSignOut} />
          </aside>

          <main className="min-w-0">
            <Outlet context={{ account, loading: account === undefined, preview, updateAccount, signOut: handleSignOut }} />
          </main>
        </div>
      </div>
    </div>
  );
}
