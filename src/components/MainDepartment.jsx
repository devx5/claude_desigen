import { useRef, useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SectionHeading from './ui/SectionHeading';
import { STORE_CATEGORIES } from '../lib/catalog';
import hairlogo from '../assets/img/icon/hairlogo.webp';
import skin from '../assets/img/icon/skin.webp';
import selfcare from '../assets/img/icon/selfcare.webp';
import mekup from '../assets/img/icon/mekup.webp';
import bodycare from '../assets/img/icon/bodycare.webp';
import accessories from '../assets/img/icon/accessories.webp';
import babycare from '../assets/img/icon/babycare.webp';
import medical from '../assets/img/icon/medical.webp';
import supp from '../assets/img/icon/supp.webp';

// Card image per category slug. Names and slugs come from lib/catalog.js (one source for
// the navbar, the filters and this section). A category without an image is not shown here.
const CATEGORY_IMAGES = {
  skincare: skin,
  haircare: hairlogo,
  makeup: mekup,
  bodycare,
  'personal-care': selfcare,
  accessories,
  'baby-care': babycare,
  'medical-supplies': medical,
  supplements: supp,
};

const categories = STORE_CATEGORIES.filter((c) => CATEGORY_IMAGES[c.slug]).map((c) => ({
  ...c,
  image: CATEGORY_IMAGES[c.slug],
  to: `/all-products?category=${encodeURIComponent(c.slug)}`,
}));

// How long the expanded card shows before the category page opens.
const EXPAND_MS = 650;

// Mouse tilt written straight to the element (no React re-render on every mouse move).
function tilt(el, e, strength, extra = '') {
  const r = el.getBoundingClientRect();
  const rx = (e.clientX - r.left) / r.width - 0.5;
  const ry = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform = `perspective(850px) translate3d(${(rx * 10 * strength).toFixed(2)}px, ${(ry * 10 * strength).toFixed(2)}px, 0) rotateX(${(-ry * 16).toFixed(2)}deg) rotateY(${(rx * 16).toFixed(2)}deg) ${extra}`;
}
function resetTilt(el) {
  el.style.transform = '';
}

function MainDepartment() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const timerRef = useRef(0);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(false);
  const [active, setActive] = useState(null);

  const checkScrollPosition = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const currentScroll = Math.abs(el.scrollLeft);
    const maxScroll = el.scrollWidth - el.clientWidth;
    setIsAtStart(currentScroll <= 5);
    setIsAtEnd(currentScroll >= maxScroll - 5);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    checkScrollPosition();
    el.addEventListener('scroll', checkScrollPosition, { passive: true });
    window.addEventListener('resize', checkScrollPosition);
    return () => {
      el.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, [checkScrollPosition]);

  const close = useCallback(() => {
    clearTimeout(timerRef.current);
    setActive(null);
  }, []);

  // While a card is expanded: Esc cancels, and the page behind does not scroll.
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => e.key === 'Escape' && close();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [active, close]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleScroll = (direction) => {
    containerRef.current?.scrollBy({ left: direction === 'left' ? -300 : 300, behavior: 'smooth' });
  };

  // One click: the card expands to the center (the original animation), then the category opens.
  // Ctrl/Cmd/Shift/middle click and reduced motion keep the normal link behavior.
  const openCategory = (e, category) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    resetTilt(e.currentTarget);
    setActive(category);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => navigate(category.to), EXPAND_MS);
  };

  return (
    <div>
      {/* Blur layer over the whole screen while a card is expanded */}
      <div
        onClick={close}
        aria-hidden="true"
        className={`fixed inset-0 z-30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          active ? 'pointer-events-auto backdrop-blur-md bg-slate-950/35 opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* The chosen card, expanded in the middle of the screen (60vw x 60vh) */}
      <div
        onClick={close}
        className={`fixed inset-0 z-40 flex items-center justify-center p-[20vh] transition-opacity duration-300 ease-out ${
          active ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {active && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={active.name}
            onClick={(e) => e.stopPropagation()}
            className="dept-pop"
          >
            <div
              onMouseMove={(e) => tilt(e.currentTarget, e, 0.8, 'scale(1.02)')}
              onMouseLeave={(e) => resetTilt(e.currentTarget)}
              className="relative w-[60vw] h-[60vh] min-w-[300px] min-h-[260px] rounded-3xl border border-white/30 overflow-hidden shadow-2xl bg-cover bg-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ backgroundImage: `url(${active.image})` }}
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black/70 z-10" />

              <button
                type="button"
                onClick={close}
                aria-label="إغلاق"
                className="absolute top-4 left-4 z-30 w-9 h-9 rounded-full bg-white/90 text-slate-900 hover:bg-white font-bold text-sm flex items-center justify-center shadow cursor-pointer"
              >
                ✕
              </button>

              <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-6">
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white pb-5 drop-shadow">{active.name}</h3>
                <Link
                  to={active.to}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-night hover:bg-brand-500 hover:text-white text-xs sm:text-sm font-bold transition-all duration-300 shadow cursor-pointer"
                >
                  <span aria-hidden="true">&#8592;</span>
                  <span>استكشفي القسم</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      <section className="section relative bg-gradient-to-b from-brand-light to-brand-500 ">
        <div className="container-page">
          <div className={`panel transition-all duration-300 ${active ? 'blur-[4px] opacity-55' : 'blur-0 opacity-100'}`}>
            <SectionHeading
              title="تسوق حسب الأقسام الرئيسية"
              subtitle="اختر القسم المناسب لاحتياجاتك واستكشف أفضل المنتجات الأصلية"
            />

            <div className="flex items-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={() => handleScroll('left')}
                className={`w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-700 hover:bg-pink-600 active:bg-pink-600 hover:text-white active:text-white hover:border-pink-600 active:border-pink-600 transition-all duration-300 shrink-0 z-10 ${
                  isAtStart ? 'opacity-50 grayscale cursor-not-allowed text-gray-800' : ''
                }`}
                disabled={isAtStart}
                aria-label="الأقسام السابقة"
              >
                <span aria-hidden="true">→</span>
              </button>

              <div className="flex-1 overflow-hidden py-2">
                <ul
                  ref={containerRef}
                  className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-none py-1"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {categories.map((item) => (
                    <li key={item.slug} className="shrink-0">
                      <Link
                        to={item.to}
                        onClick={(e) => openCategory(e, item)}
                        onMouseMove={(e) => tilt(e.currentTarget, e, 0.6, 'scale(1.05)')}
                        onMouseLeave={(e) => resetTilt(e.currentTarget)}
                        className="min-w-[140px] md:min-w-[170px] h-[160px] md:h-[180px] group relative flex flex-col justify-end p-4 rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
                        style={{ transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease' }}
                      >
                        <img
                          loading="lazy"
                          decoding="async"
                          src={item.image}
                          alt=""
                          draggable="false"
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 group-active:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent transition-opacity duration-300 group-hover:from-black/80" />
                        <span className="relative z-10 font-bold text-white text-sm md:text-base text-center group-hover:text-pink-200 transition-colors">
                          {item.name}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleScroll('right')}
                className={`w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-700 hover:bg-pink-600 active:bg-pink-600 hover:text-white active:text-white hover:border-pink-600 active:border-pink-600 transition-all duration-300 shrink-0 z-10 ${
                  isAtEnd ? 'opacity-50 grayscale cursor-not-allowed text-gray-800' : ''
                }`}
                disabled={isAtEnd}
                aria-label="الأقسام التالية"
              >
                <span aria-hidden="true">←</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MainDepartment;
