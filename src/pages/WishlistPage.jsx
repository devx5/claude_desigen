import { useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, X, Check, ArrowLeft, TrendingDown } from 'lucide-react';
import { useWishlist } from '../context/wishlistContextValue';
import { useCart } from '../context/cartContextValue';
import { ProductsContext } from '../context/productsContextValue';
import { formatPrice } from '../lib/format';
import { getSafeImageUrl } from '../lib/safeImageUrl';
import Seo from '../components/Seo';
import { getProductsByIds, PAGED_CATALOG_READY } from '../services/products';
import { isCancelled } from '../lib/api';

const SORTS = {
  newest: { label: 'المضاف حديثًا', fn: (a, b) => b.addedAt - a.addedAt },
  price_asc: { label: 'السعر: الأقل أولًا', fn: (a, b) => a.price - b.price },
  price_desc: { label: 'السعر: الأعلى أولًا', fn: (a, b) => b.price - a.price },
};

export default function WishlistPage() {
  const { items, remove, clear } = useWishlist();
  const { addItem } = useCart();
  const { products: listProducts } = useContext(ProductsContext);
  // Paged catalog (off until the backend is ready): one request for the saved products only
  const [savedLive, setSavedLive] = useState([]);
  const idsKey = items.map((i) => i.productId).filter((id) => id != null).join(',');
  useEffect(() => {
    if (!PAGED_CATALOG_READY || !idsKey) return undefined;
    const controller = new AbortController();
    getProductsByIds(idsKey.split(','), { signal: controller.signal })
      .then(setSavedLive)
      .catch((err) => {
        if (!isCancelled(err)) setSavedLive([]);
      });
    return () => controller.abort();
  }, [idsKey]);
  const products = PAGED_CATALOG_READY ? savedLive : listProducts;
  const [sort, setSort] = useState('newest');
  const [added, setAdded] = useState({});

  // Saved items keep a snapshot. When the live product is loaded, show its current price and stock.
  const rows = useMemo(() => {
    const live = new Map((Array.isArray(products) ? products : []).map((p) => [`p-${p.id}`, p]));
    return items
      .map((item) => {
        const p = live.get(item.key);
        const price = p ? p.price : item.price;
        return {
          ...item,
          price,
          image: p?.thumbnail || item.image,
          inStock: p ? p.inStock !== false : true,
          priceDropped: p ? price < item.price : false,
          savedPrice: item.price,
        };
      })
      .sort(SORTS[sort].fn);
  }, [items, products, sort]);

  const available = rows.filter((r) => r.inStock);

  const addToCart = (row) => {
    addItem({ key: row.key, productId: row.productId, title: row.title, brand: row.brand, image: row.image, price: row.price });
    setAdded((a) => ({ ...a, [row.key]: true }));
    setTimeout(() => setAdded((a) => ({ ...a, [row.key]: false })), 1800);
  };

  const addAll = () => available.forEach(addToCart);

  return (
    <div className="min-h-[70vh] bg-gradient-to-b from-brand-light to-brand-500 px-4 py-8" dir="rtl">
      <Seo title="المفضلة" description="المنتجات اللي حفظتيها في المفضلة على مكه ستور." path="/wishlist" noindex />

      <div className="max-w-6xl mx-auto">
        <div className="bg-white/90 rounded-2xl shadow-sm border border-white/60 p-5 sm:p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-full bg-accent-50 text-accent-600 flex items-center justify-center">
              <Heart className="w-5 h-5 fill-accent-600" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-gray-900">المفضلة</h1>
              <p className="text-sm text-gray-500">
                {items.length === 0 ? 'لسه مفيش منتجات' : `${items.length} منتج محفوظ على الجهاز ده`}
              </p>
            </div>
          </div>

          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="wishlist-sort">ترتيب</label>
              <select
                id="wishlist-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 focus:outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-100"
              >
                {Object.entries(SORTS).map(([value, s]) => (
                  <option key={value} value={value}>{s.label}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={addAll}
                disabled={available.length === 0}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent-600 hover:bg-accent-700 disabled:bg-gray-300 text-white text-xs font-bold transition shadow-sm active:scale-95"
              >
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                أضف الكل للسلة ({available.length})
              </button>
              <button
                type="button"
                onClick={() => window.confirm('مسح كل المنتجات من المفضلة؟') && clear()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-500 hover:text-red-600 hover:bg-red-50 transition"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                مسح الكل
              </button>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white/90 rounded-2xl shadow-sm p-10 sm:p-14 text-center">
            <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-accent-50 flex items-center justify-center">
              <Heart className="w-9 h-9 text-accent-400" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-extrabold text-gray-900 mb-2">قايمة المفضلة فاضية</h2>
            <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
              اضغطي على ♡ فوق أي منتج عشان تحفظيه هنا وترجعيله بعدين.
            </p>
            <Link
              to="/all-products"
              className="inline-flex items-center gap-2 bg-accent-600 hover:bg-accent-700 text-white font-bold py-3 px-6 rounded-xl transition shadow-sm"
            >
              تصفحي المنتجات
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {rows.map((row) => {
              const img = getSafeImageUrl(row.image, '');
              return (
                <li key={row.key} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => remove(row.key)}
                      aria-label={`إزالة ${row.title} من المفضلة`}
                      title="إزالة"
                      className="absolute top-2 left-2 z-10 w-8 h-8 rounded-full bg-white/95 text-gray-500 hover:text-red-600 shadow flex items-center justify-center transition active:scale-90"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {row.priceDropped && (
                      <span className="absolute top-2 right-2 z-10 flex items-center gap-1 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow">
                        <TrendingDown className="w-3 h-3" aria-hidden="true" />
                        السعر نزل
                      </span>
                    )}
                    <Link to={`/product/${row.productId}`} className="block aspect-square bg-gray-50 overflow-hidden">
                      {img && (
                        <img
                          src={img}
                          alt={row.title}
                          loading="lazy"
                          decoding="async"
                          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${row.inStock ? '' : 'grayscale opacity-60'}`}
                        />
                      )}
                    </Link>
                  </div>

                  <div className="p-3 sm:p-4 flex-1 flex flex-col">
                    <Link to={`/product/${row.productId}`} className="text-sm font-bold text-gray-800 line-clamp-2 hover:text-accent-600 mb-1">
                      {row.title}
                    </Link>
                    {row.brand && <p className="text-[11px] text-gray-400 mb-2 truncate">{row.brand}</p>}

                    <div className="mt-auto">
                      <p className="flex items-baseline gap-2 mb-3">
                        <span className="text-accent-600 font-extrabold">{formatPrice(row.price)}</span>
                        {row.priceDropped && <span className="text-xs text-gray-400 line-through">{formatPrice(row.savedPrice)}</span>}
                      </p>
                      <button
                        type="button"
                        disabled={!row.inStock}
                        onClick={() => addToCart(row)}
                        className={`w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 ${
                          !row.inStock
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : added[row.key]
                              ? 'bg-emerald-600 text-white'
                              : 'bg-accent-600 hover:bg-accent-700 text-white'
                        }`}
                      >
                        {!row.inStock ? (
                          'غير متوفر حاليًا'
                        ) : added[row.key] ? (
                          <>
                            <Check className="w-4 h-4" aria-hidden="true" /> اتضاف للسلة
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-4 h-4" aria-hidden="true" /> أضف للسلة
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {items.length > 0 && (
          <p className="text-center text-xs text-white/90 mt-6">
            المفضلة محفوظة على الجهاز والمتصفح ده.
          </p>
        )}
      </div>
    </div>
  );
}
