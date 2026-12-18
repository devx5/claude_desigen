import { useRef, useState, useEffect } from 'react';
import lcar from '../assets/img/best_seler_img/lcar.webp';
import creem from '../assets/img/best_seler_img/creem.webp';
import frute from '../assets/img/best_seler_img/frute.webp';
import shia from '../assets/img/best_seler_img/shia.webp';
import { Link } from 'react-router-dom';
import SectionHeading from './ui/SectionHeading';
import { getSafeImageUrl } from '../lib/safeImageUrl';
import { useCart } from '../context/cartContextValue';
import WishlistButton from './WishlistButton';

// Best sellers are local demo data for now, so they get their own cart key (bs-)
const toCartItem = (p) => ({
  key: `bs-${p.id}`,
  productId: p.id,
  title: p.title,
  brand: p.category,
  image: p.image,
  price: p.price,
});


const products = [
  {
    id: 1,
    category: 'العناية بالبشرة',
    title: 'سيروم الهيالورونيك اسيد المرطب',
    image: lcar,
    alt: 'Lcar',
    ratingCount: '(48)',
    price: '250 ج.م',
    oldPrice: '320 ج.م',
    badge: 'الأكثر مبيعاً',
  },
  {
    id: 2,
    category: 'المكياج',
    title: 'أحمر شفاه مات طويل الثبات',
    image: creem,
    alt: 'Creem',
    ratingCount: '(64)',
    price: '180 ج.م',
    oldPrice: null,
    badge: 'الأكثر مبيعاً',
  },
  {
    id: 3,
    category: 'العناية بالشعر',
    title: 'ماسك الشعر المغذي بزيت الأرجان',
    image: frute,
    alt: 'Frute',
    ratingCount: '(35)',
    price: '310 ج.م',
    oldPrice: '390 ج.م',
    badge: 'الأكثر مبيعاً',
  },
  {
    id: 4,
    category: 'العناية بالجسم',
    title: 'مقشر الجسم الطبيعي بالقهوة',
    image: shia,
    alt: 'Shia',
    ratingCount: '(52)',
    price: '220 ج.م',
    oldPrice: null,
    badge: 'الأكثر مبيعاً',
  },
  {
    id: 5,
    category: 'العناية بالبشرة',
    title: 'غسول وجه إضافي للتجربة',
    image: lcar,
    alt: 'Lcar',
    ratingCount: '(12)',
    price: '200 ج.م',
    oldPrice: null,
    badge: 'الأكثر مبيعاً',
  },
];

function PestSeler() {
  const scrollRef = useRef(null);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(true);
  const [imageTilt, setImageTilt] = useState({ x: 0, y: 0, moveX: 0, moveY: 0 });
  const [hoveredImageKey, setHoveredImageKey] = useState(null);
  const [activeProduct, setActiveProduct] = useState(null);
  const [addedKey, setAddedKey] = useState(null);
  const { addItem } = useCart();

  const handleAdd = (p) => {
    addItem(toCartItem(p));
    setAddedKey(p.id);
    window.setTimeout(() => setAddedKey((k) => (k === p.id ? null : k)), 1500);
  };

  const checkScrollPosition = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollRight(scrollLeft > 10);
      setCanScrollLeft(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (container) {
      checkScrollPosition();
      container.addEventListener('scroll', checkScrollPosition);
      window.addEventListener('resize', checkScrollPosition);
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', checkScrollPosition);
        window.removeEventListener('resize', checkScrollPosition);
      }
    };
  }, []);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const cardWidth = scrollRef.current.querySelector('[data-product-card]')?.offsetWidth || 300;
      const gap = window.innerWidth >= 768 ? 24 : 16;
      const scrollAmount = direction === 'right' ? -(cardWidth + gap) : cardWidth + gap;

      scrollRef.current.scrollBy({
        left: scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleImageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    setImageTilt({
      x: -(ry * 10),
      y: rx * 10,
      moveX: rx * 6,
      moveY: ry * 6,
    });
  };

  const handleImageMouseLeave = () => {
    setImageTilt({ x: 0, y: 0, moveX: 0, moveY: 0 });
    setHoveredImageKey(null);
  };

  const isAnyActive = activeProduct !== null;

  return (
    <div>
      {/* طبقة بلور على كامل الشاشة عند تفعيل كارت */}
      <div
        onClick={() => setActiveProduct(null)}
        aria-hidden="true"
        className={`fixed inset-0 z-30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isAnyActive
            ? 'pointer-events-auto backdrop-blur-md bg-slate-950/35 opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />

      {/* الكارت النشط مكبّر في منتصف الشاشة (60vw x 60vh) */}
      <div
        onClick={() => setActiveProduct(null)}
        className={`fixed inset-0 z-40 flex items-center justify-center p-[20vh] transition-opacity duration-300 ease-out ${
          isAnyActive ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {activeProduct && (
          <div
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
            className="relative w-[60vw] h-[60vh] min-w-[300px] min-h-[280px] rounded-3xl border border-white/30 bg-white overflow-y-auto shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col md:flex-row"
          >
            <button
              type="button"
              onClick={() => setActiveProduct(null)}
              aria-label="إغلاق"
              className="absolute top-3 left-3 z-30 w-9 h-9 rounded-full bg-white/95 text-slate-900 hover:bg-pink-600 hover:text-white font-bold text-sm flex items-center justify-center shadow cursor-pointer transition-colors"
            >
              ✕
            </button>

            <div
              onMouseEnter={() => setHoveredImageKey('modal-img')}
              onMouseMove={handleImageMouseMove}
              onMouseLeave={handleImageMouseLeave}
              className="relative md:w-1/2 h-48 md:h-full bg-gray-100 shrink-0 overflow-hidden"
            >
              <span className="absolute top-3 right-3 bg-pink-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow z-10">
                {activeProduct.badge}
              </span>
              <WishlistButton item={toCartItem(activeProduct)} />
              {getSafeImageUrl(activeProduct.image, '') && (
                <img decoding="async"
                  src={getSafeImageUrl(activeProduct.image, '')}
                  alt={String(activeProduct.alt || activeProduct.title || 'منتج')}
                  className="w-full h-full object-cover transition-transform duration-200 ease-out will-change-transform"
                  style={{
                    transform:
                      hoveredImageKey === 'modal-img'
                        ? `perspective(900px) translate3d(${imageTilt.moveX}px, ${imageTilt.moveY}px, 0) rotateX(${imageTilt.x * 0.8}deg) rotateY(${imageTilt.y * 0.8}deg) scale(1.03)`
                        : 'perspective(900px) translate3d(0px, 0px, 0) rotateX(0deg) rotateY(0deg) scale(1)',
                  }}
                />
              )}
            </div>

            <div className="p-6 flex flex-col justify-between flex-grow text-right">
              <div>
                <span className="text-xs font-semibold text-pink-600">
                  {activeProduct.category}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-gray-800 mt-1">
                  {String(activeProduct.title || 'منتج')}
                </h3>

                <div className="flex items-center gap-1.5 my-3">
                  <span className="text-yellow-400 text-sm">★★★★★</span>
                  <span className="text-gray-500 text-xs">{activeProduct.ratingCount}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-pink-600 font-bold text-lg sm:text-xl">
                    {activeProduct.price}
                  </span>
                  {activeProduct.oldPrice && (
                    <span className="text-gray-400 text-xs sm:text-sm line-through mr-2">
                      {activeProduct.oldPrice}
                    </span>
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
                    className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2.5 rounded-xl transition-colors duration-300 cursor-pointer text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow"
                    title="إضافة للسلة"
                  >
                    <span>{addedKey === activeProduct.id ? '✓' : '🛒'}</span>
                    <span>{addedKey === activeProduct.id ? 'تمت الإضافة' : 'إضافة للسلة'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <section className="section relative bg-gradient-to-b from-brand-500 to-brand-light">
        <div
          className={`container-page transition-all duration-300 ${
            isAnyActive ? 'blur-[4px] opacity-55' : 'blur-0 opacity-100'
          }`}
        >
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
                <span className="group-hover:-translate-x-1 group-active:-translate-x-1 transition-transform">
                  ←
                </span>
              </Link>
            }
          />

          <div className="relative px-8 md:px-12">
            <button
              type="button"
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className={`absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full shadow-md flex items-center justify-center transition-all ${
                canScrollRight
                  ? ' text-gray-700 hover:bg-pink-600 active:bg-pink-600 hover:text-white active:text-white cursor-pointer'
                  : 'bg-gray-100 text-gray-300 cursor-not-allowed'
              }`}
            >
              ❮
            </button>

            <button
              type="button"
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className={`absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full shadow-md flex items-center justify-center transition-all ${
                canScrollLeft
                  ? ' text-gray-700 hover:bg-pink-600 active:bg-pink-600 active:text-white hover:text-white cursor-pointer'
                  : 'bg-gray-100 text-gray-300 cursor-not-allowed'
              }`}
            >
             ❯    
            </button>

            <div
              ref={scrollRef}
              dir="ltr"
              className="flex gap-4 md:gap-6 overflow-x-auto scroll-smooth py-2 px-1"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {products.map((product, index) => {
                const safeImg = getSafeImageUrl(product.image, '');
                const safeTitle = String(product.title || 'منتج');
                const safeAlt = String(product.alt || safeTitle);
                const cardKey = `${product.id}-${index}`;
                const isImageHovered = !isAnyActive && hoveredImageKey === cardKey;

                return (
                  <div
                    key={cardKey}
                    data-product-card
                    dir="rtl"
                    onClick={() => setActiveProduct(product)}
                    className="w-full sm:w-[calc(50%-12px)] md:w-[calc(33.333%-16px)] lg:w-[calc(25%-18px)] flex-shrink-0 bg-white rounded-2xl border border-gray-100 hover:border-pink-200 active:border-pink-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden group text-right cursor-pointer"
                  >
                    <div
                      onMouseEnter={() => setHoveredImageKey(cardKey)}
                      onMouseMove={handleImageMouseMove}
                      onMouseLeave={handleImageMouseLeave}
                      className="relative bg-gray-50 h-48 md:h-60 overflow-hidden flex items-center justify-center"
                    >
                      <span className="absolute top-3 right-3 bg-pink-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm z-20 pointer-events-none animate-pulse">
                        {product.badge}
                      </span>
                      <Link
                        to={`/product/${product.id}`}
                        title="details"
                        onClick={(e) => e.stopPropagation()}
                        className="absolute inset-0 z-20"
                      />
                      <WishlistButton item={toCartItem(product)} className="z-30" />
                      {safeImg && (
                        <img
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-200 ease-out will-change-transform"
                          style={{
                            transform: isImageHovered
                              ? `perspective(900px) translate3d(${imageTilt.moveX}px, ${imageTilt.moveY}px, 0) rotateX(${imageTilt.x}deg) rotateY(${imageTilt.y}deg) scale(1.03)`
                              : 'perspective(900px) translate3d(0px, 0px, 0) rotateX(0deg) rotateY(0deg) scale(1)',
                          }}
                          src={safeImg}
                          alt={safeAlt}
                        />
                      )}
                    </div>

                    <div className="p-4 flex flex-col flex-grow">
                      <span className="text-caption mb-1">{product.category}</span>
                      <h3 className="text-card-title line-clamp-1 group-hover:text-pink-600 group-active:text-pink-600 transition-colors">
                        {safeTitle}
                      </h3>

                      <div className="flex items-center gap-1 my-2">
                        <span className="text-yellow-400 text-xs">★★★★★</span>
                        <span className="text-gray-400 text-xs">{product.ratingCount}</span>
                      </div>

                      <div className="mt-auto pt-3 border-t border-gray-50 flex items-center justify-between">
                        <div>
                          <span className="text-pink-600 font-bold text-base md:text-lg">
                            {product.price}
                          </span>
                          {product.oldPrice && (
                            <span className="text-gray-400 text-xs line-through mr-2">
                              {product.oldPrice}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAdd(product);
                          }}
                          aria-label={`إضافة ${product.title} للسلة`}
                          className="bg-pink-50 hover:bg-pink-600 active:bg-pink-600 text-pink-600 hover:text-white active:text-white p-2.5 rounded-xl transition-colors duration-300 cursor-pointer relative z-20"
                          title="إضافة للسلة"
                        >
                          <span className="text-lg">{addedKey === product.id ? '✓' : '🛒'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
         </div>
        </div>
      </section>
    </div>
  );
}

export default PestSeler;