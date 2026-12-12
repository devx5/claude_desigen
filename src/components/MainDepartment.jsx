import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import hairlogo from '../assets/img/icon/hairlogo.jpg';
import skin from '../assets/img/icon/skin.webp';
import selfcare from '../assets/img/icon/selfcare.jpg';
import mekup from '../assets/img/icon/mekup.jpg';
import bodycare from '../assets/img/icon/bodycare.jpg';
import accessories from '../assets/img/icon/accessories.webp';
import babycare from '../assets/img/icon/babycare.webp';
import medical from '../assets/img/icon/medical.png';
import supp from '../assets/img/icon/supp.webp';

function getSafeImageUrl(rawUrl, fallback = '') {
  if (!rawUrl) return fallback;
  if (typeof rawUrl !== 'string') return rawUrl;
  const trimmed = rawUrl.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.href;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

const categories = [
  { id: 1, name: 'العناية بالبشرة', icon: skin, to: '/all-products' },
  { id: 2, name: 'العناية بالشعر', icon: hairlogo, to: '/all-products' },
  { id: 3, name: 'المكياج', icon: mekup, to: '/all-products' },
  { id: 4, name: 'العناية بالجسم', icon: bodycare, to: '/all-products' },
  { id: 5, name: 'العناية الشخصية', icon: selfcare, to: '/all-products' },
  { id: 6, name: 'الإكسسوارات', icon: accessories, to: '/all-products' },
  { id: 7, name: 'العناية بالأطفال', icon: babycare, to: '/all-products' },
  { id: 8, name: 'المستلزمات', icon: medical, to: '/all-products' },
  { id: 9, name: 'المكملات', icon: supp, to: '/all-products' },
];

function MainDepartment() {
  const containerRef = useRef(null);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(false);
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0, moveX: 0, moveY: 0 });
  const [hoveredCardId, setHoveredCardId] = useState(null);
  const [activeCardId, setActiveCardId] = useState(null);

  const checkScrollPosition = () => {
    if (containerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
      const currentScroll = Math.abs(scrollLeft);
      const maxScroll = scrollWidth - clientWidth;
      setIsAtStart(currentScroll <= 5);
      setIsAtEnd(currentScroll >= maxScroll - 5);
    }
  };

  useEffect(() => {
    const container = containerRef.current;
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

  const handleScroll = (direction) => {
    if (containerRef.current) {
      const scrollAmount = 300;
      containerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseTilt({
      x: -(ry * 16),
      y: rx * 16,
      moveX: rx * 10,
      moveY: ry * 10,
    });
  };

  const handleCardMouseLeave = () => {
    setMouseTilt({ x: 0, y: 0, moveX: 0, moveY: 0 });
    setHoveredCardId(null);
  };

  const activeCategory = categories.find((c) => c.id === activeCardId) || null;
  const isAnyActive = activeCategory !== null;

  return (
    <div>
      {/* طبقة بلور على كامل الشاشة عند تفعيل كارت */}
      <div
        onClick={() => setActiveCardId(null)}
        aria-hidden="true"
        className={`fixed inset-0 z-30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isAnyActive
            ? 'pointer-events-auto backdrop-blur-md bg-slate-950/35 opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />

      {/* الكارت النشط مكبّر في منتصف الشاشة (60vw x 60vh) */}
      <div
        onClick={() => setActiveCardId(null)}
        className={`fixed inset-0 z-40 flex items-center justify-center p-[20vh] transition-opacity duration-300 ease-out ${
          isAnyActive ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {activeCategory && (
          <div
            onClick={(e) => e.stopPropagation()}
            onMouseMove={handleCardMouseMove}
            onMouseLeave={() => setMouseTilt({ x: 0, y: 0, moveX: 0, moveY: 0 })}
            className="relative w-[60vw] h-[60vh] min-w-[300px] min-h-[260px] rounded-3xl border border-white/30 overflow-hidden shadow-2xl bg-cover bg-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              backgroundImage: `url(${getSafeImageUrl(activeCategory.icon, '')})`,
              transform: `perspective(900px) translate3d(${mouseTilt.moveX * 0.8}px, ${mouseTilt.moveY * 0.8}px, 0) rotateX(${mouseTilt.x * 0.85}deg) rotateY(${mouseTilt.y * 0.85}deg) scale(${
                isAnyActive ? 1.02 : 0.85
              })`,
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black/70 z-10"
            />

            <button
              type="button"
              onClick={() => setActiveCardId(null)}
              aria-label="إغلاق"
              className="absolute top-4 left-4 z-30 w-9 h-9 rounded-full bg-white/90 text-slate-900 hover:bg-white font-bold text-sm flex items-center justify-center shadow cursor-pointer"
            >
              ✕
            </button>

            <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-6">
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white pb-5 drop-shadow">
                {activeCategory.name}
              </h3>

              <Link
                to={activeCategory.to}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-[#1C1C1C] hover:bg-[#659287] hover:text-white text-xs sm:text-sm font-bold transition-all duration-300 shadow cursor-pointer"
              >
                <span>&#8592;</span>
                <span>استكشفي القسم</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      <section className="relative py-12 bg-gradient-to-b from-[#659287] to-[#CFECF3]">
        <div
          className={`container mx-auto px-4 bg-white/30 py-10 rounded-2xl shadow-lg transition-all duration-300 ${
            isAnyActive ? 'blur-[4px] opacity-55' : 'blur-0 opacity-100'
          }`}
        >
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
              تسوق حسب الأقسام الرئيسية
            </h2>
            <p className="text-gray-500 text-sm py-3">
              اختر القسم المناسب لاحتياجاتك واستكشف أفضل المنتجات الأصلية
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => handleScroll('left')}
              className={`w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-700 hover:bg-pink-600 active:bg-pink-600 hover:text-white active:text-white hover:border-pink-600 active:border-pink-600 transition-all duration-300 shrink-0 z-10 ${
                isAtStart ? 'opacity-50 grayscale cursor-not-allowed text-gray-800' : ''
              }`}
              disabled={isAtStart}
              title="السابق"
            >
              ←
            </button>

            <div className="flex-1 overflow-hidden py-2">
              <div
                ref={containerRef}
                className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-none py-1"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {categories.map((item, index) => {
                  const safeIcon = getSafeImageUrl(item.icon, '');
                  const safeName = String(item.name || 'قسم');
                  const isHovered = !isAnyActive && hoveredCardId === item.id;

                  return (
                    <div
                      key={item.id ?? `dept-${index}`}
                      onMouseEnter={() => setHoveredCardId(item.id)}
                      onMouseMove={handleCardMouseMove}
                      onMouseLeave={handleCardMouseLeave}
                      onClick={() => setActiveCardId(item.id)}
                      className="min-w-[140px] md:min-w-[170px] h-[160px] md:h-[180px] group relative flex flex-col justify-end p-4 rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden shrink-0 select-none cursor-pointer"
                      style={{
                        transform: isHovered
                          ? `perspective(850px) translate3d(${mouseTilt.moveX * 0.6}px, ${mouseTilt.moveY * 0.6}px, 0) rotateX(${mouseTilt.x}deg) rotateY(${mouseTilt.y}deg) scale(1.05)`
                          : 'perspective(850px) translate3d(0px, 0px, 0) rotateX(0deg) rotateY(0deg) scale(1)',
                        transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms ease',
                      }}
                    >
                      {safeIcon && (
                        <img
                          src={safeIcon}
                          alt={safeName}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 group-active:scale-110 transition-transform duration-500"
                        />
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent transition-opacity duration-300 group-hover:from-black/80" />

                      <span className="relative z-10 font-bold text-white text-sm md:text-base text-center group-hover:text-pink-200 transition-colors">
                        {safeName}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleScroll('right')}
              className={`w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-gray-700 hover:bg-pink-600 active:bg-pink-600 hover:text-white active:text-white hover:border-pink-600 active:border-pink-600 transition-all duration-300 shrink-0 z-10 ${
                isAtEnd ? 'opacity-50 grayscale cursor-not-allowed text-gray-800' : ''
              }`}
              disabled={isAtEnd}
              title="التالي"
            >
              →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MainDepartment;