import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Star,
  Minus,
  Plus,
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { getSafeImageUrl } from '../../lib/safeImageUrl';
import { getProduct } from '../../services/products';
import { isCancelled } from '../../lib/api';
import Seo from '../Seo';
import { formatPrice } from '../../lib/format';


const ProductDetails = () => {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const cleanId = String(id || '').trim().slice(0, 64);

    setLoading(true);
    setError('');
    setQuantity(1);
    setIsFavorite(false);

    if (!cleanId) {
      setProduct(null);
      setSelectedImage('');
      setError('معرف المنتج غير صالح.');
      setLoading(false);
      return () => controller.abort();
    }

    const fetchProduct = async () => {
      try {
        const data = await getProduct(cleanId, { signal: controller.signal });

        if (!controller.signal.aborted) {
          const rawImages = Array.isArray(data?.images) ? data.images : [];
          const safeImages = rawImages
            .map((img) => getSafeImageUrl(img, ''))
            .filter(Boolean);
          const safeThumb = getSafeImageUrl(data?.thumbnail, '');
          const list = safeImages.length ? safeImages : [safeThumb].filter(Boolean);

          setProduct(data && typeof data === 'object' ? data : null);
          setSelectedImage(list[0] || '');
          setLoading(false);
        }
      } catch (err) {
        if (isCancelled(err)) {
          return;
        }
        if (!controller.signal.aborted) {
          setProduct(null);
          setSelectedImage('');
          setError('تعذر تحميل بيانات المنتج حالياً.');
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      controller.abort();
    };
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    const safeTitle = String(product.title || 'منتج').slice(0, 120);
    alert(`تمت إضافة (${quantity}) من "${safeTitle}" إلى السلة 🛒`);
  };

  void isFavorite;

  if (loading) {
    return (
      <div
        className="bg-gradient-to-b from-brand-500 to-brand-light min-h-screen py-8 animate-pulse"
        dir="rtl"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-4 w-48 bg-white/50 rounded mb-6" />

          <div className="bg-white/70 rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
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
        <Link to="/all-products" className="text-sm font-bold text-accent-600 underline">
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
    <div className="min-h-screen py-8">
      <Seo
        title={safeTitle}
        description={String(product.description || '').slice(0, 155)}
        path={`/product/${encodeURIComponent(String(product.id ?? ''))}`}
        image={images[0]}
      />
      <script type="application/ld+json">{productJsonLd}</script>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 text-xs text-gray-500 pb-3">
          <Link to="/" className="hover:text-accent-600">
            الرئيسية
          </Link>
          <span>/</span>
          <Link to="/all-products" className="hover:text-accent-600">
            المنتجات
          </Link>
          <span>/</span>
          <span className="text-gray-900 font-bold truncate">{safeTitle}</span>
        </div>

        <div className="bg-white/70 rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:text-accent-600 transition shadow-sm"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="الصورة التالية"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:text-accent-600 transition shadow-sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition bg-gray-50 ${
                      activeImage === img
                        ? 'border-accent-600'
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
                <span className="text-xs font-extrabold uppercase tracking-wider text-accent-600 bg-accent-50 px-3 py-2 rounded-full animate-pulse">
                  {String(product.brand || product.category || 'منتج')}
                </span>
                <span
                  className={`text-xs font-bold ${
                    safeStock > 0 ? 'text-brand-600' : 'text-red-500'
                  }`}
                >
                  {safeStock > 0 ? `متوفر (${safeStock} قطعة)` : 'غير متوفر حالياً'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 pb-3">
                {safeTitle}
              </h1>

              <div className="flex items-center gap-2 text-xs text-gray-600 pb-5">
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{Math.max(0, Math.min(5, Number(product.rating) || 0)).toFixed(1)}</span>
                </div>
                <span>({Array.isArray(product.reviews) ? product.reviews.length : 0} تقييم)</span>
              </div>

              <div className="flex items-baseline gap-3 border-b border-gray-100 pb-3">
                <span className="text-3xl font-black text-accent-600 pl-2">
                  {formatPrice(safePrice)}
                </span>
                {oldPrice && (
                  <span className="text-sm text-gray-400 line-through">
                    {formatPrice(oldPrice)}
                  </span>
                )}
                {safeDiscount > 0 && (
                  <span className="text-xs font-bold text-accent-600 bg-accent-50 px-2.5 py-1 rounded-full">
                    وفر {Math.round(safeDiscount)}%
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-600 leading-relaxed pt-3">
                {String(product.description || '')}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-40">
                <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 overflow-hidden">
                  <button
                    type="button"
                    disabled={safeStock <= 0}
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
                    disabled={safeStock <= 0}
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
                  disabled={safeStock <= 0}
                  onClick={handleAddToCart}
                  className="flex-1 min-w-[200px] bg-accent-600 hover:bg-accent-700 disabled:bg-gray-300 text-white font-bold py-3.5 px-6 rounded-xl transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>إضافة إلى السلة</span>
                </button>

                <button
                  type="button"
                  aria-label="إضافة للمفضلة"
                  onClick={() => setIsFavorite((prev) => !prev)}
                  className={`group w-12 h-12 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                    isFavorite
                      ? 'text-red-500 border-red-200 bg-red-50/60'
                      : 'border-gray-200 text-gray-600 hover:text-red-500 hover:border-red-200'
                  }`}
                >
                  <Heart
                    className={`w-5 h-5 transition-colors ${
                      isFavorite
                        ? 'fill-red-500 text-red-500'
                        : 'group-hover:fill-red-500'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 border-t border-gray-100 text-xs text-gray-600">
              <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl">
                <Truck className="w-4 h-4 text-accent-600 flex-shrink-0" />
                <span>توصيل سريع وآمن</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-accent-600 flex-shrink-0" />
                <span>منتجات أصلية 100%</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-xl">
                <RotateCcw className="w-4 h-4 text-accent-600 flex-shrink-0" />
                <span>إرجاع سهل وميسر</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-3">
          <Link
            to="/all-products"
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-accent-600"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة لتصفح المنتجات</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;