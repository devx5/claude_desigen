import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import { getSafeImageUrl } from '../lib/safeImageUrl';
import { formatPrice } from '../lib/format';
import { useCart, MAX_QTY } from '../context/cartContextValue';
import { useAuth } from '../context/authContextValue';
import { calculateTotals } from '../lib/order';
import { applyCoupon } from '../services/coupons';
import { track, toAnalyticsItem } from '../lib/analytics';
import Seo from './Seo';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=400';


const CartPage = () => {
  const { items: cartItems, count, subtotal, setQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [promoCode, setPromoCode] = useState('');
  // { status: 'applied' | 'pending' | 'invalid', code, discount, message } from services/coupons
  const [coupon, setCoupon] = useState(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  // The discount is only what the server confirmed; nothing is worked out in the browser
  const confirmedDiscount = coupon?.status === 'applied' ? coupon.discount : 0;
  const { shipping: shippingFee, discount: discountAmount, total: grandTotal } = calculateTotals(cartItems, {
    discount: confirmedDiscount,
  });
  const hasFreeShipping = subtotal > 0 && shippingFee === 0;
  const couponCode = coupon && coupon.status !== 'invalid' ? coupon.code : '';

  // Report the cart view once per visit to the page
  useEffect(() => {
    if (cartItems.length) track('view_cart', { items: cartItems.map((i) => toAnalyticsItem(i)) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (checkingCoupon) return;
    setCheckingCoupon(true);
    try {
      setCoupon(await applyCoupon(promoCode, cartItems));
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleRemove = (item) => {
    track('remove_from_cart', { items: [toAnalyticsItem(item)] });
    removeItem(item.key);
  };

  if (cartItems.length === 0) {
    return (
      <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-[70vh] px-4 py-16 text-center" dir="rtl">
        <Seo title="سلة التسوق" path="/cart" noindex />
        <div className="max-w-md mx-auto rounded-3xl bg-white/70 backdrop-blur-md border border-white/60 shadow-[0_20px_50px_-30px_rgba(30,60,50,0.5)] p-8">
          <div className="w-24 h-24 bg-pink-50 text-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <ShoppingBag className="w-12 h-12" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">سلة التسوق فاضية</h1>
          <p className="text-gray-600 mb-8 text-sm">ضيفي المنتجات اللي عجبتك وهتلاقيها هنا.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/all-products"
              className="inline-flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-md"
            >
              تسوقي الآن
            </Link>
            <Link
              to="/offers"
              className="inline-flex items-center gap-2 bg-white hover:bg-pink-50 text-pink-600 border border-pink-200 font-bold py-3 px-6 rounded-xl transition"
            >
              شوفي العروض
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-screen py-8" dir="rtl">
      <Seo title="سلة التسوق" path="/cart" noindex />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 border-b border-gray-200 pb-4 flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900">
            سلة التسوق{' '}
            <span className="text-pink-600 text-lg font-bold">({count} {count === 1 ? 'منتج' : count <= 10 ? 'منتجات' : 'منتج'})</span>
          </h1>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('تفريغ السلة بالكامل؟')) clearCart();
            }}
            className="text-xs font-semibold text-gray-600 hover:text-red-600 flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            تفريغ السلة
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 flex flex-col gap-4">
            {hasFreeShipping && (
              <div className="bg-pink-50 border border-pink-100 rounded-2xl p-4 flex items-center gap-3" role="status">
                <Truck className="w-5 h-5 text-pink-600" />
                <span className="text-xs sm:text-sm font-semibold text-gray-800">
                  مبروك! لقد حصلت على شحن مجاني 🚀
                </span>
              </div>
            )}

            {cartItems.map((item) => {
              const safePrice = Math.max(0, Number(item.price) || 0);
              const safeQty = Math.max(1, Math.floor(Number(item.quantity) || 1));
              const safeImg = getSafeImageUrl(item.image, FALLBACK_IMAGE);
              const productPath = item.productId != null && item.productId !== '' ? `/product/${encodeURIComponent(String(item.productId))}` : null;

              return (
                <div
                  key={item.key}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center gap-4 sm:gap-6"
                >
                  {(() => {
                    const image = (
                      <img loading="lazy" decoding="async"
                        src={safeImg}
                        alt={String(item.title || 'منتج')}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    );
                    const box = 'group block w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 bg-gray-50 rounded-xl overflow-hidden border border-gray-100';
                    // The name below is the main link; the image is a second way in for mouse/touch only
                    return productPath ? (
                      <Link to={productPath} tabIndex={-1} aria-hidden="true" className={box}>{image}</Link>
                    ) : (
                      <div className={box}>{image}</div>
                    );
                  })()}

                  <div className="flex-1 w-full flex flex-col justify-between gap-2">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-gray-400">
                          {String(item.brand || '')}
                        </span>
                        <h3 className="font-bold text-gray-900 text-sm sm:text-base line-clamp-1">
                          {productPath ? (
                            <Link to={productPath} className="hover:text-pink-600 hover:underline underline-offset-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 rounded">
                              {String(item.title || 'منتج')}
                            </Link>
                          ) : (
                            String(item.title || 'منتج')
                          )}
                        </h3>
                        {item.variantLabel && (
                          <span className="block text-xs text-gray-500 mt-0.5">{item.variantLabel}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(item)}
                        aria-label={`حذف ${item.title} من السلة`}
                        className="text-gray-400 hover:text-red-500 p-1.5 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-2">
                      <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => (safeQty <= 1 ? handleRemove(item) : setQuantity(item.key, safeQty - 1))}
                          aria-label={safeQty <= 1 ? 'حذف المنتج' : 'تقليل الكمية'}
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-xs font-bold text-gray-800">
                          {safeQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(item.key, safeQty + 1)}
                          disabled={safeQty >= MAX_QTY}
                          aria-label="زيادة الكمية"
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-left">
                        {safeQty > 1 && (
                          <span className="block text-[10px] text-gray-400">
                            {formatPrice(safePrice)} × {safeQty}
                          </span>
                        )}
                        <span className="text-base font-black text-pink-600">
                          {formatPrice((safePrice * safeQty))}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4">
                ملخص الطلب
              </h2>

              <form onSubmit={handleApplyPromo} className="mb-5">
                <label htmlFor="cart-coupon" className="sr-only">كود الخصم</label>
                <div className="flex gap-2">
                  <input
                    id="cart-coupon"
                    type="text"
                    maxLength={30}
                    autoComplete="off"
                    dir="ltr"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="كود الخصم"
                    className="flex-1 min-w-0 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs uppercase font-bold text-right placeholder:text-right focus:outline-none focus:border-pink-500"
                  />
                  <button
                    type="submit"
                    disabled={checkingCoupon || !promoCode.trim()}
                    className="bg-gray-900 text-white px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-50"
                  >
                    {checkingCoupon ? '...' : 'تطبيق'}
                  </button>
                </div>
                {coupon && (
                  <p
                    role="status"
                    className={`text-[11px] font-semibold mt-2 ${
                      coupon.status === 'invalid' ? 'text-red-500' : 'text-emerald-700'
                    }`}
                  >
                    {coupon.message}
                  </p>
                )}
              </form>

              <div className="space-y-3 text-xs border-t border-gray-100 pt-4">
                <div className="flex justify-between text-gray-600">
                  <span>المجموع الفرعي</span>
                  <span className="font-bold text-gray-900">{formatPrice(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>الخصم ({coupon.code})</span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                {coupon?.status === 'pending' && (
                  <div className="flex justify-between gap-3 text-emerald-700">
                    <span>كود الخصم <span dir="ltr" className="font-bold">{coupon.code}</span></span>
                    <span>يتحسب عند التأكيد</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>التوصيل</span>
                  <span>
                    {shippingFee === 0 ? (
                      <span className="text-emerald-600 font-bold">مجاناً</span>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </span>
                </div>
                <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between items-center text-base font-black text-gray-900">
                  <span>المجموع الكلي</span>
                  <span className="text-xl text-pink-600">{formatPrice(grandTotal)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout', { state: { coupon: couponCode } })}
                className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-3.5 px-4 rounded-xl mt-6 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <span>متابعة الشراء الآمن</span>
                <CheckCircle2 className="w-5 h-5" />
              </button>

              <p className="text-[11px] text-gray-500 text-center mt-4">
                {user ? (
                  <>طلباتك ونقاطك في <Link to="/account" className="text-pink-600 font-bold underline">حسابي</Link></>
                ) : (
                  <>
                    عندك حساب؟{' '}
                    <Link to="/login" className="text-pink-600 font-bold underline">سجّلي دخولك</Link>
                    {' '}عشان تتابعي طلباتك وتجمعي نقاط
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;