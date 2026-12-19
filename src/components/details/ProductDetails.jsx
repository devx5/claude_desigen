import { useContext, useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Minus,
  Plus,
  ShoppingBag,
  Check,
  Truck,
  ShieldCheck,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { getSafeImageUrl } from '../../lib/safeImageUrl';
import { getProduct, peekProduct } from '../../services/products';
import { isCancelled } from '../../lib/api';
import { ProductsContext } from '../../context/productsContextValue';
import Seo from '../Seo';
import WishlistButton from '../WishlistButton';
import { formatPrice } from '../../lib/format';
import { useCart, cartItemFromProduct } from '../../context/cartContextValue';
import { track, toAnalyticsItem } from '../../lib/analytics';


const imagesOf = (data) => {
  const safeImages = (Array.isArray(data?.images) ? data.images : [])
    .map((img) => getSafeImageUrl(img, ''))
    .filter(Boolean);
  const safeThumb = getSafeImageUrl(data?.thumbnail, '');
  return safeImages.length ? safeImages : [safeThumb].filter(Boolean);
};

// A new product id mounts a fresh page (key={id}), so nothing from the previous product is
// carried over and nothing has to be reset by hand.
const ProductDetailsPage = () => {
  const { id } = useParams();
  const cleanId = String(id || '').trim().slice(0, 64);
  return <ProductDetails key={cleanId} id={cleanId} />;
};

const ProductDetails = ({ id: cleanId }) => {
  // Products already loaded by the list. Read through a ref so a list update doesn't refetch the page.
  const { products: listProducts } = useContext(ProductsContext);
  const listRef = useRef(listProducts);
  useEffect(() => {
    listRef.current = listProducts;
  }, [listProducts]);

  // Show what we already have at once, before any request: the saved full copy (this visit),
  // or the card data from the list. The page never goes blank when the product is known.
  const [initial] = useState(() => {
    if (!cleanId) return { product: null, fresh: true };
    const cached = peekProduct(cleanId);
    const fromList = (Array.isArray(listProducts) ? listProducts : []).find((p) => String(p?.id) === cleanId);
    return { product: cached?.product || fromList || null, fresh: Boolean(cached?.fresh) };
  });

  const [product, setProduct] = useState(initial.product);
  const [selectedImage, setSelectedImage] = useState(() => imagesOf(initial.product)[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimer = useRef(0);
  const { addItem } = useCart();
  const [loading, setLoading] = useState(Boolean(cleanId) && !initial.product);
  const [error, setError] = useState(cleanId ? '' : 'معرف المنتج غير صالح.');
  const [detailsFailed, setDetailsFailed] = useState(false);

  useEffect(() => {
    // No id, or a full copy younger than 5 minutes: nothing to ask the server
    if (!cleanId || initial.fresh) return undefined;
    const controller = new AbortController();
    const shown = Boolean(initial.product);

    // Load the full details (description, gallery, real price and stock) in the background
    getProduct(cleanId, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        const list = imagesOf(data);
        setProduct(data && typeof data === 'object' ? data : null);
        // keep the picture the visitor chose, if it is still in the gallery
        setSelectedImage((prev) => (prev && list.includes(prev) ? prev : list[0] || ''));
        setLoading(false);
      })
      .catch((err) => {
        if (isCancelled(err) || controller.signal.aborted) return;
        if (shown) {
          // keep the card data on screen, but never pretend the missing parts are known
          setDetailsFailed(true);
          return;
        }
        setProduct(null);
        setSelectedImage('');
        setError('تعذر تحميل بيانات المنتج حالياً.');
        setLoading(false);
      });

    return () => controller.abort();
  }, [cleanId, initial]);

  // One product view per product, once its full details are in (not the quick card copy)
  const viewedRef = useRef(null);
  useEffect(() => {
    if (!product || product.isPartial || viewedRef.current === product.id) return;
    viewedRef.current = product.id;
    track('view_item', { items: [toAnalyticsItem(product, 1)] });
  }, [product]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(cartItemFromProduct(product), quantity);
    setJustAdded(true);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setJustAdded(false), 2000);
  };


  if (loading) {
    return (
      <div
        className="bg-gradient-to-b from-brand-light to-brand-500 min-h-screen py-8 animate-pulse"
        dir="rtl"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-4 w-48 bg-white/50 rounded mb-6" />

          <div className="bg-white/90 rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="aspect-square w-full bg-gray-200/80 rounded-2xl" />
              <div className="flex items-center gap-3">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="w-20 h-20 rounded-xl bg-gray-200/80" />
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <div className="h-6 w-24 bg-gray-200/80 rounded-full" />
                  <div className="h-4 w-28 bg-gray-200/80 rounded" />
                </div>
                <div className="h-8 w-3/4 bg-gray-200/80 rounded-lg" />
                <div className="h-4 w-32 bg-gray-200/80 rounded" />
                <div className="h-9 w-36 bg-gray-200/80 rounded-lg" />
                <div className="space-y-2 pt-2">
                  <div className="h-4 w-full bg-gray-200/80 rounded" />
                  <div className="h-4 w-11/12 bg-gray-200/80 rounded" />
                  <div className="h-4 w-2/3 bg-gray-200/80 rounded" />
                </div>

                <div className="flex items-center gap-4 pt-4">
                  <div className="h-11 w-32 bg-gray-200/80 rounded-xl" />
                  <div className="h-12 flex-1 bg-gray-200/80 rounded-xl" />
                  <div className="h-12 w-12 bg-gray-200/80 rounded-xl" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-gray-100">
                {[1, 2, 3].map((box) => (
                  <div key={box} className="h-11 bg-gray-200/80 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center" dir="rtl">
        <p className="text-red-600 font-bold mb-4">{error || 'المنتج غير موجود'}</p>
        <Link to="/all-products" className="text-sm font-bold text-pink-600 underline">
          العودة إلى المنتجات
        </Link>
      </div>
    );
  }

  const rawImages = Array.isArray(product.images) ? product.images : [];
  const safeImages = rawImages.map((img) => getSafeImageUrl(img, '')).filter(Boolean);
  const safeThumb = getSafeImageUrl(product.thumbnail, '');
  const images = safeImages.length ? safeImages : [safeThumb].filter(Boolean);
  const activeImage = getSafeImageUrl(selectedImage, images[0] || '');
  const currentIndex = Math.max(0, images.indexOf(activeImage));
  const safeTitle = String(product.title || 'منتج');

  const safePrice = Math.max(0, Number(product.price) || 0);
  const safeDiscount = Math.max(0, Math.min(99, Number(product.discountPercentage) || 0));
  const safeStock = Math.max(0, Math.floor(Number(product.stock) || 0));
  // Card data only (from the list) until the full details arrive: stock, description and gallery wait for the server
  const partial = Boolean(product.isPartial);
  const canBuy = !partial && safeStock > 0;

  const oldPrice =
    safeDiscount > 0 ? safePrice / (1 - safeDiscount / 100) : null;

  const handlePrevImage = () => {
    if (images.length <= 1) return;
    const prevIndex = (currentIndex - 1 + images.length) % images.length;
    setSelectedImage(images[prevIndex]);
  };

  const handleNextImage = () => {
    if (images.length <= 1) return;
    const nextIndex = (currentIndex + 1) % images.length;
    setSelectedImage(images[nextIndex]);
  };

  // Structured data: lets Google show price, stock and rating under the result
  const productJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: safeTitle,
    image: images,
    description: String(product.description || '').slice(0, 300),
    brand: product.brand ? { '@type': 'Brand', name: String(product.brand) } : undefined,
    offers: {
      '@type': 'Offer',
      price: safePrice.toFixed(2),
      priceCurrency: import.meta.env.VITE_CURRENCY || 'EGP',
      availability: safeStock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating: Number(product.rating) > 0
      ? { '@type': 'AggregateRating', ratingValue: Number(product.rating).toFixed(1), reviewCount: Array.isArray(product.reviews) ? Math.max(1, product.reviews.length) : 1 }
      : undefined,
  });

  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-screen py-8">
      <Seo
        title={safeTitle}
        description={String(product.description || '').slice(0, 155)}
        path={`/product/${encodeURIComponent(String(product.id ?? ''))}`}
        image={images[0]}
      />
      {!partial && <script type="application/ld+json">{productJsonLd}</script>}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs text-gray-500 pb-3">
          <Link to="/" className="hover:text-pink-600">
            الرئيسية
          </Link>
          <span>/</span>
          <Link to="/all-products" className="hover:text-pink-600">
            المنتجات
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-bold truncate">{safeTitle}</span>
        </div>

        <div className="bg-white/90 rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative aspect-square w-full bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
              {activeImage && (
                <img fetchPriority="high" decoding="async"
                  src={activeImage}
                  alt={safeTitle}
                  className="w-full h-full object-contain p-4"
                />
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="الصورة السابقة"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:text-pink-600 transition shadow-sm"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="الصورة التالية"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:text-pink-600 transition shadow-sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {partial && !detailsFailed && (
              <div className="flex items-center gap-3 animate-pulse" aria-hidden="true">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="w-20 h-20 rounded-xl bg-gray-200/80" />
                ))}
              </div>
            )}

            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition bg-gray-50 ${
                      activeImage === img
                        ? 'border-pink-600'
                        : 'border-gray-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img loading="lazy" decoding="async"
                      src={img}
                      alt={`${safeTitle} ${idx + 1}`}
                      className="w-full h-full object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-15">
                <span className="text-xs font-extrabold uppercase tracking-wider text-pink-600 bg-pink-50 px-3 py-2 rounded-full animate-pulse">
                  {String(product.brand || product.category || 'منتج')}
                </span>
                {partial ? (
                  detailsFailed ? (
                    <span className="text-xs font-bold text-gray-500">تعذر التحقق من التوفر</span>
                  ) : (
                    <span className="h-4 w-24 rounded bg-gray-200/80 animate-pulse" aria-label="جاري التحقق من التوفر" />
                  )
                ) : (
                  <span
                    className={`text-xs font-bold ${
                      safeStock > 0 ? 'text-emerald-600' : 'text-red-500'
                    }`}
                  >
                    {safeStock > 0 ? `متوفر (${safeStock} قطعة)` : 'غير متوفر حالياً'}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 pb-3">
                {safeTitle}
              </h1>

              <div className="flex items-center gap-2 text-xs text-gray-600 pb-5">
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{Math.max(0, Math.min(5, Number(product.rating) || 0)).toFixed(1)}</span>
                </div>
                {(!partial || Array.isArray(product.reviews)) && (
                  <span>({Array.isArray(product.reviews) ? product.reviews.length : 0} تقييم)</span>
                )}
              </div>

              <div className="flex items-baseline gap-3 border-b border-gray-100 pb-3">
                <span className="text-3xl font-black text-pink-600 pl-2">
                  {formatPrice(safePrice)}
                </span>
                {oldPrice && (
                  <span className="text-sm text-gray-400 line-through">
                    {formatPrice(oldPrice)}
                  </span>
                )}
                {safeDiscount > 0 && (
                  <span className="text-xs font-bold text-pink-600 bg-pink-50 px-2.5 py-1 rounded-full">
                    وفر {Math.round(safeDiscount)}%
                  </span>
                )}
              </div>

              {partial ? (
                detailsFailed ? (
                  <p className="text-sm text-gray-500 leading-relaxed pt-3">
                    تعذر تحميل باقي تفاصيل المنتج. حدّثي الصفحة للمحاولة مرة أخرى.
                  </p>
                ) : (
                  <div className="space-y-2 pt-3 animate-pulse" aria-label="جاري تحميل التفاصيل">
                    <div className="h-4 w-full bg-gray-200/80 rounded" />
                    <div className="h-4 w-11/12 bg-gray-200/80 rounded" />
                    <div className="h-4 w-2/3 bg-gray-200/80 rounded" />
                  </div>
                )
              ) : (
                <p className="text-sm text-gray-600 leading-relaxed pt-3">
                  {String(product.description || '')}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-40">
                <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 overflow-hidden">
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-11 flex items-center justify-center text-gray-700 hover:bg-gray-200 transition cursor-pointer disabled:opacity-50"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-11 text-center text-sm font-bold text-gray-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() =>
                      setQuantity((q) =>
                        safeStock > 0 ? Math.min(safeStock, q + 1) : Math.min(99, q + 1)
                      )
                    }
                    className="w-10 h-11 flex items-center justify-center text-gray-700 hover:bg-gray-200 transition cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={handleAddToCart}
                  className={`flex-1 min-w-[200px] disabled:bg-gray-300 text-white font-bold py-3.5 px-6 rounded-xl transition-colors duration-300 flex items-center justify-center gap-2 shadow-sm cursor-pointer ${
                    justAdded ? 'bg-green-600 hover:bg-green-700' : 'bg-pink-600 hover:bg-pink-700'
                  }`}
                >
                  {justAdded ? <Check className="w-5 h-5" aria-hidden="true" /> : <ShoppingBag className="w-5 h-5" aria-hidden="true" />}
                  <span aria-live="polite">{justAdded ? `تمت إضافة ${quantity} للسلة` : 'إضافة إلى السلة'}</span>
                </button>

                <WishlistButton item={cartItemFromProduct(product)} variant="square" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-gray-100 text-xs text-gray-600">
              <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl">
                <Truck className="w-4 h-4 text-pink-600 flex-shrink-0" />
                <span>توصيل سريع وآمن</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-pink-600 flex-shrink-0" />
                <span>منتجات أصلية 100%</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl">
                <RotateCcw className="w-4 h-4 text-pink-600 flex-shrink-0" />
                <span>إرجاع سهل وميسر</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-3">
          <Link
            to="/all-products"
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-pink-600"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة لتصفح المنتجات</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;