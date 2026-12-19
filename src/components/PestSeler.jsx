import { useRef, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Check, Eye, Star } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import WishlistButton from './WishlistButton';
import { useCart, cartItemFromProduct } from '../context/cartContextValue';
import { getBestSellers } from '../services/products';
import { useInView } from '../hooks/useInView';
import { isCancelled } from '../lib/api';
import { formatPrice } from '../lib/format';
import { categoryName } from '../lib/catalog';

const SKELETON_COUNT = 4;

// Image tilt written straight to the element (no React re-render on every mouse move).
function tiltImage(box, img, e, strength) {
  const r = box.getBoundingClientRect();
  const rx = (e.clientX - r.left) / r.width - 0.5;
  const ry = (e.clientY - r.top) / r.height - 0.5;
  if (Math.abs(rx) > 0.5 || Math.abs(ry) > 0.5) {
    img.style.transform = '';
    return;
  }
  img.style.transform = `perspective(900px) translate3d(${(rx * 6).toFixed(2)}px, ${(ry * 6).toFixed(2)}px, 0) rotateX(${(-ry * 10 * strength).toFixed(2)}deg) rotateY(${(rx * 10 * strength).toFixed(2)}deg) scale(1.03)`;
}

const productLabel = (p) => p.categoryName || categoryName(p.categorySlug, '');
const reviewsCount = (p) => p.reviewsCount ?? (Array.isArray(p.reviews) ? p.reviews.length : 0);

/** Real rating only: nothing is shown for a product without reviews. */
function Rating({ product, size = 'sm' }) {
  const value = Math.round(Number(product.rating) * 10) / 10;
  if (!(value > 0)) return null;
  const count = reviewsCount(product);
  const icon = size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  return (
    <div className="flex items-center gap-1.5" aria-label={`التقييم ${value} من 5`}>
      <span className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => {
          const fill = Math.max(0, Math.min(1, value - (i - 1)));
          return (
            <span key={i} className={`relative ${icon}`}>
              <Star className={`absolute inset-0 ${icon} text-gray-200 fill-gray-200`} />
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star className={`${icon} text-yellow-400 fill-yellow-400`} />
              </span>
            </span>
          );
        })}
      </span>
      <span className={`text-gray-500 ${size === 'lg' ? 'text-xs' : 'text-xs'}`}>
        {value}
        {count > 0 && ` (${count})`}
      </span>
    </div>
  );
}

function PestSeler() {
  const scrollRef = useRef(null);
  const addedTimer = useRef(0);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [activeProduct, setActiveProduct] = useState(null);
  const [addedId, setAddedId] = useState(null);
  const { addItem } = useCart();
  const [sectionRef, inView] = useInView();

  // Ask the server only when the visitor scrolls near this section
  useEffect(() => {
    if (!inView) return undefined;
    const controller = new AbortController();
    getBestSellers({ signal: controller.signal })
      .then(setProducts)
      .catch((err) => {
        if (!isCancelled(err)) setProducts([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [inView]);

  const handleAdd = (p) => {
    addItem(cartItemFromProduct(p));
    setAddedId(p.id);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAddedId(null), 1500);
  };
  useEffect(() => () => clearTimeout(addedTimer.current), []);

  const checkScrollPosition = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollPrev(scrollLeft > 10);
    setCanScrollNext(scrollLeft + clientWidth < scrollWidth - 10);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    checkScrollPosition();
    el.addEventListener('scroll', checkScrollPosition, { passive: true });
    window.addEventListener('resize', checkScrollPosition);
    return () => {
      el.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, [checkScrollPosition, products.length]);

  const scroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth = el.querySelector('[data-product-card]')?.offsetWidth || 300;
    const gap = window.innerWidth >= 768 ? 24 : 16;
    el.scrollBy({ left: direction === 'prev' ? -(cardWidth + gap) : cardWidth + gap, behavior: 'smooth' });
  };

  const closeQuickView = useCallback(() => setActiveProduct(null), []);

  // Quick view open: Esc closes it and the page behind does not scroll.
  useEffect(() => {
    if (!activeProduct) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeQuickView();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [activeProduct, closeQuickView]);

  // Nothing to sell: the section is hidden instead of showing an empty slider.
  if (!loading && products.length === 0) return null;

  const isAnyActive = activeProduct !== null;

  return (
    <div>
      {/* Blur layer over the whole screen while quick view is open */}
      <div
        onClick={closeQuickView}
        aria-hidden="true"
        className={`fixed inset-0 z-30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isAnyActive ? 'pointer-events-auto backdrop-blur-md bg-slate-950/35 opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Quick view, in the middle of the screen (60vw x 60vh) */}
      <div
        onClick={closeQuickView}
        className={`fixed inset-0 z-40 flex items-center justify-center p-[20vh] transition-opacity duration-300 ease-out ${
          isAnyActive ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {activeProduct && (
          <div
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-label={`نظرة سريعة: ${activeProduct.title}`}
            onClick={(e) => e.stopPropagation()}
            className="relative w-[60vw] h-[60vh] min-w-[300px] min-h-[280px] rounded-3xl border border-white/30 bg-white overflow-y-auto shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col md:flex-row"
          >
            <button
              type="button"
              onClick={closeQuickView}
              aria-label="إغلاق"
              autoFocus
              className="absolute top-3 left-3 z-30 w-9 h-9 rounded-full bg-white/95 text-slate-900 hover:bg-pink-600 hover:text-white font-bold text-sm flex items-center justify-center shadow cursor-pointer transition-colors"
            >
              ✕
            </button>

            <div
              onMouseMove={(e) => tiltImage(e.currentTarget, e.currentTarget.querySelector('img'), e, 0.8)}
              onMouseLeave={(e) => {
                const img = e.currentTarget.querySelector('img');
                if (img) img.style.transform = '';
              }}
              className="relative md:w-1/2 h-48 md:h-full bg-gray-100 shrink-0 overflow-hidden"
            >
              {activeProduct.onSale && (
                <span className="absolute top-3 right-3 bg-pink-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow z-10">
                  -{activeProduct.discountPercent}%
                </span>
              )}
              <WishlistButton item={cartItemFromProduct(activeProduct)} />
              {activeProduct.thumbnail && (
                <img
                  decoding="async"
                  src={activeProduct.thumbnail}
                  alt={activeProduct.title}
                  className="w-full h-full object-cover transition-transform duration-200 ease-out will-change-transform"
                />
              )}
            </div>

            {/* Content sits together in the middle: name, rating, short description, then price and actions */}
            <div className="p-6 md:p-8 flex flex-col justify-center gap-5 flex-grow text-right">
              <div>
                <span className="text-xs font-semibold text-pink-600">{productLabel(activeProduct)}</span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-gray-800 mt-1">{activeProduct.title}</h3>
                <div className="mt-3">
                  <Rating product={activeProduct} size="lg" />
                </div>
                {activeProduct.description && (
                  <p className="mt-4 text-sm text-gray-600 leading-relaxed line-clamp-4">{activeProduct.description}</p>
                )}
                {activeProduct.inStock !== null && (
                  <p className={`mt-3 text-xs font-bold ${activeProduct.inStock ? 'text-green-700' : 'text-gray-500'}`}>
                    {activeProduct.inStock ? 'متوفر' : 'غير متوفر حالياً'}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-pink-600 font-bold text-lg sm:text-xl">{formatPrice(activeProduct.price)}</span>
                  {activeProduct.oldPrice && (
                    <span className="text-gray-400 text-xs sm:text-sm line-through mr-2">{formatPrice(activeProduct.oldPrice)}</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/product/${activeProduct.id}`}
                    className="px-4 py-2.5 rounded-xl border border-pink-200 text-pink-600 hover:bg-pink-50 text-xs sm:text-sm font-bold transition-colors"
                  >
                    التفاصيل
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleAdd(activeProduct)}
                    className={`text-white px-4 py-2.5 rounded-xl transition-colors duration-300 cursor-pointer text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow ${
                      addedId === activeProduct.id ? 'bg-green-600 hover:bg-green-700' : 'bg-pink-600 hover:bg-pink-700'
                    }`}
                  >
                    {addedId === activeProduct.id ? (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span aria-live="polite">{addedId === activeProduct.id ? 'تمت الإضافة' : 'إضافة للسلة'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <section ref={sectionRef} className="section relative bg-gradient-to-b from-brand-500 to-brand-light">
        <div className={`container-page transition-all duration-300 ${isAnyActive ? 'blur-[4px] opacity-55' : 'blur-0 opacity-100'}`}>
          <div className="panel">
            <SectionHeading
              align="start"
              title="الأكثر طلباً ومبيعاً"
              subtitle="المنتجات الأكثر ثقة وطلباً من عملائنا المميزين"
              action={
                <Link
                  to="/all-products"
                  className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 active:text-pink-700 font-bold text-sm md:text-base transition-colors group"
                >
                  <span>عرض كل المنتجات</span>
                  <span aria-hidden="true" className="group-hover:-translate-x-1 group-active:-translate-x-1 transition-transform">
                    ←
                  </span>
                </Link>
              }
            />

            <div className="relative px-8 md:px-12">
              <button
                type="button"
                onClick={() => scroll('prev')}
                disabled={!canScrollPrev}
                aria-label="المنتجات السابقة"
                className={`absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full shadow-md flex items-center justify-center transition-all ${
                  canScrollPrev
                    ? ' text-gray-700 hover:bg-pink-600 active:bg-pink-600 hover:text-white active:text-white cursor-pointer'
                    : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                }`}
              >
                <span aria-hidden="true">❮</span>
              </button>

              <button
                type="button"
                onClick={() => scroll('next')}
                disabled={!canScrollNext}
                aria-label="المنتجات التالية"
                className={`absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full shadow-md flex items-center justify-center transition-all ${
                  canScrollNext
                    ? ' text-gray-700 hover:bg-pink-600 active:bg-pink-600 active:text-white hover:text-white cursor-pointer'
                    : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                }`}
              >
                <span aria-hidden="true">❯</span>
              </button>

              <ul
                ref={scrollRef}
                dir="ltr"
                aria-busy={loading}
                className="flex gap-4 md:gap-6 overflow-x-auto scroll-smooth py-2 px-1"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {loading
                  ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
                      <li
                        key={`sk-${i}`}
                        data-product-card
                        aria-hidden="true"
                        className="w-full sm:w-[calc(50%-12px)] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse"
                      >
                        <div className="h-48 md:h-60 bg-gray-100" />
                        <div className="p-4 space-y-3">
                          <div className="h-3 w-1/3 rounded bg-gray-100" />
                          <div className="h-4 w-4/5 rounded bg-gray-100" />
                          <div className="h-4 w-1/2 rounded bg-gray-100" />
                        </div>
                      </li>
                    ))
                  : products.map((product) => {
                      const isAdded = addedId === product.id;
                      return (
                        <li
                          key={product.id}
                          data-product-card
                          dir="rtl"
                          onMouseMove={(e) => {
                            const box = e.currentTarget.querySelector('[data-tilt-box]');
                            tiltImage(box, box.querySelector('img'), e, 1);
                          }}
                          onMouseLeave={(e) => {
                            const img = e.currentTarget.querySelector('[data-tilt-box] img');
                            if (img) img.style.transform = '';
                          }}
                          className="relative w-full sm:w-[calc(50%-12px)] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 bg-white rounded-2xl border border-gray-100 hover:border-pink-200 active:border-pink-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden group text-right focus-within:border-pink-200"
                        >
                          <div data-tilt-box className="relative bg-gray-50 h-48 md:h-60 overflow-hidden flex items-center justify-center">
                            {product.onSale && (
                              <span className="absolute top-3 right-3 bg-pink-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm z-20 pointer-events-none animate-pulse">
                                -{product.discountPercent}%
                              </span>
                            )}
                            <WishlistButton item={cartItemFromProduct(product)} className="z-30" />
                            <button
                              type="button"
                              onClick={() => setActiveProduct(product)}
                              aria-label={`نظرة سريعة على ${product.title}`}
                              className="absolute bottom-3 inset-x-3 z-30 flex items-center justify-center gap-1.5 rounded-xl bg-white/95 text-pink-600 hover:bg-pink-600 hover:text-white text-xs font-bold py-2 shadow transition-all duration-300 cursor-pointer md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0"
                            >
                              <Eye className="w-4 h-4" aria-hidden="true" />
                              نظرة سريعة
                            </button>
                            {product.thumbnail && (
                              <img
                                loading="lazy"
                                decoding="async"
                                src={product.thumbnail}
                                alt=""
                                className="w-full h-full object-cover transition-transform duration-200 ease-out will-change-transform"
                              />
                            )}
                          </div>

                          <div className="p-4 flex flex-col flex-grow">
                            <span className="text-caption mb-1">{productLabel(product)}</span>
                            <h3 className="text-card-title line-clamp-2 min-h-[2lh] group-hover:text-pink-600 group-active:text-pink-600 transition-colors">
                              {/* The whole card opens the product page (stretched link) */}
                              <Link
                                to={`/product/${product.id}`}
                                className="before:absolute before:inset-0 before:z-10 before:content-[''] focus-visible:outline-none"
                              >
                                {product.title}
                              </Link>
                            </h3>

                            <div className="my-2 min-h-4">
                              <Rating product={product} />
                            </div>

                            <div className="mt-auto pt-3 border-t border-gray-50 flex items-center justify-between">
                              <div>
                                <span className="text-pink-600 font-bold text-base md:text-lg">{formatPrice(product.price)}</span>
                                {product.oldPrice && (
                                  <span className="text-gray-400 text-xs line-through mr-2">{formatPrice(product.oldPrice)}</span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleAdd(product)}
                                aria-label={isAdded ? `تمت إضافة ${product.title} للسلة` : `إضافة ${product.title} للسلة`}
                                className={`p-2.5 rounded-xl transition-colors duration-300 cursor-pointer relative z-20 ${
                                  isAdded
                                    ? 'bg-green-600 text-white hover:bg-green-700'
                                    : 'bg-pink-50 hover:bg-pink-600 active:bg-pink-600 text-pink-600 hover:text-white active:text-white'
                                }`}
                              >
                                {isAdded ? <Check className="w-5 h-5" aria-hidden="true" /> : <ShoppingCart className="w-5 h-5" aria-hidden="true" />}
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PestSeler;
