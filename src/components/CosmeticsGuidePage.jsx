import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import acneImg from '../assets/img/icon/acne.webp';
import droughtImg from '../assets/img/icon/drought.jpg';
import witImg from '../assets/img/icon/wit.webp';
import hairlessImg from '../assets/img/icon/hairless.webp';

const cosmeticCategories = [
  {
    id: 1,
    title: 'العناية بالشعر',
    description: 'شامبو، بلسم، زيوت، وحلول التقصف والتساقط',
    bgImage: hairlessImg,
    to: '/all-products',
  },
  {
    id: 2,
    title: 'العناية بالبشرة',
    description: 'غسول، سيروم، مرطبات، وعلاج الحبوب والتصبغات',
    bgImage: acneImg,
    to: '/all-products',
  },
  {
    id: 3,
    title: 'العناية بالجسم',
    description: 'لوشن، مقشرات، مرطبات عميقة، وتنعيم الجسم',
    bgImage: droughtImg,
    to: '/all-products',
  },
  {
    id: 4,
    title: 'العناية الشخصية',
    description: 'منتجات النظافة اليومية والحماية والانتعاش',
    bgImage: witImg,
    to: '/all-products',
  },
  {
    id: 5,
    title: 'المكياج والإكسسوارات',
    description: 'مستحضرات التجميل اليومية والأدوات والفرش',
    bgImage: witImg,
    to: '/all-products',
  },
  {
    id: 6,
    title: 'العناية بالأطفال',
    description: 'تركيبات لطيفة وآمنة لبشرة وشعر الأطفال',
    bgImage: droughtImg,
    to: '/all-products',
  },
  {
    id: 7,
    title: 'المستلزمات والمكملات',
    description: 'مكملات دعم نضارة البشرة وقوة الشعر والأظافر',
    bgImage: hairlessImg,
    to: '/all-products',
  },
];

export default function CosmeticsGuidePage() {
  const sectionRef = useRef(null);
  const [mountProgress, setMountProgress] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(1);
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });
  const [hoveredSmallCardId, setHoveredSmallCardId] = useState(null);
  const [activeCardId, setActiveCardId] = useState(null);

  useEffect(() => {
    let rafId = null;
    const startTime = performance.now();
    const duration = 900;

    const animateMount = (now) => {
      const elapsed = now - startTime;
      const t = Math.max(0, Math.min(1, elapsed / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      setMountProgress(eased);

      if (t < 1) {
        rafId = window.requestAnimationFrame(animateMount);
      }
    };

    rafId = window.requestAnimationFrame(animateMount);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    let rafId = null;

    const updateScroll = () => {
      rafId = null;
      const node = sectionRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = (vh * 1.35 - rect.top) / (vh * 0.45);
      setScrollProgress(Math.max(0.35, Math.min(1, progress)));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleMouseMove = (e) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseTilt({ x: -(ry * 9), y: rx * 9 });
  };

  const handleMouseLeave = () => {
    setMouseTilt({ x: 0, y: 0 });
    setHoveredSmallCardId(null);
  };

  const getCardStyle = (index, hasAnyActive) => {
    const staggerDelay = Math.min(0.35, index * 0.045);
    const localMount = Math.max(0, Math.min(1, (mountProgress - staggerDelay) / (1 - staggerDelay)));
    const pairIndex = Math.floor(index / 2);
    const localScroll = Math.max(0.4, Math.min(1, (scrollProgress - pairIndex * 0.04) / 0.65));

    const p = Math.min(1, localMount * (0.4 + 0.6 * localScroll));
    const inv = 1 - p;
    const isEven = index % 2 === 0;

    return {
      opacity: hasAnyActive ? Math.min(p, 0.45) : p,
      filter: hasAnyActive ? 'blur(5px)' : 'none',
      transform: `translate3d(${(isEven ? 85 : -85) * inv}%, ${24 * inv}px, 0) rotate(${(isEven ? -14 : 14) * inv}deg) scale(${
        0.92 + 0.08 * p
      })`,
      transition:
        'transform 450ms cubic-bezier(0.22, 1, 0.36, 1), opacity 400ms cubic-bezier(0.22, 1, 0.36, 1), filter 350ms ease',
    };
  };

  const activeCard = cosmeticCategories.find((item) => item.id === activeCardId) || null;
  const isAnyActive = activeCard !== null;

  return (
    <section
      lang="ar"
      dir="rtl"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen py-12 bg-gradient-to-b from-[#659287] to-[#CFECF3] overflow-x-clip"
    >
      {/* بلور على كامل الشاشة عند تفعيل الكارت بالضغط */}
      <div
        onClick={() => setActiveCardId(null)}
        aria-hidden="true"
        className={`fixed inset-0 z-30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isAnyActive ? 'pointer-events-auto backdrop-blur-md bg-slate-950/35 opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* الكارت النشط مكبّر في منتصف الشاشة (60vw x 60vh) */}
      <div
        onClick={() => setActiveCardId(null)}
        className={`fixed inset-0 z-40 flex items-center justify-center p-[20vh] transition-opacity duration-300 ease-out ${
          isAnyActive ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {activeCard && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-[60vw] h-[60vh] min-w-[300px] min-h-[260px] rounded-3xl border border-white/30 overflow-hidden shadow-2xl bg-cover bg-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              backgroundImage: `url(${activeCard.bgImage})`,
              transform: `perspective(1000px) rotateX(${mouseTilt.x * 0.55}deg) rotateY(${mouseTilt.y * 0.55}deg) scale(${
                isAnyActive ? 1 : 0.85
              })`,
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-black/75 z-10"
            />

            <button
              type="button"
              onClick={() => setActiveCardId(null)}
              aria-label="إغلاق"
              className="absolute top-4 left-4 z-30 w-9 h-9 rounded-full bg-white/90 text-slate-900 hover:bg-white font-bold text-sm flex items-center justify-center shadow cursor-pointer"
            >
              ✕
            </button>

            <div className="relative z-20 h-full flex flex-col items-center justify-center text-center px-6 sm:px-10">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white pb-3">
                <Link
                  to={activeCard.to}
                  className="text-white hover:text-[#CFECF3] transition-colors duration-300"
                >
                  {activeCard.title}
                </Link>
              </h2>

              <p className="text-white/85 text-sm sm:text-base max-w-lg my-3 pb-5">
                {activeCard.description}
              </p>

              <Link
                to={activeCard.to}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-[#1C1C1C] hover:bg-[#659287] hover:text-white text-xs sm:text-sm font-bold transition-all duration-300 shadow cursor-pointer"
              >
                <span>&#8592;</span>
                <span>استكشفي المنتجات</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-10 bg-white/30 p-6 sm:p-10 lg:p-14 rounded-2xl shadow-lg">
        <div
          className={`relative z-10 text-center mx-auto mb-10 transition-all duration-400 ${
            isAnyActive ? 'blur-[4px] opacity-50' : 'blur-0 opacity-100'
          }`}
        >
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">
            أقسام العناية والتجميل
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            اختاري القسم المناسب لتصفح المستحضرات والمنتجات المخصصة لاحتياجك
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-sm sm:max-w-3xl lg:max-w-7xl mx-auto place-items-center">
          {cosmeticCategories.map((item, index) => {
            const isLastOddCard =
              index === cosmeticCategories.length - 1 && cosmeticCategories.length % 2 === 1;
            const isSmallHovered = !isAnyActive && hoveredSmallCardId === item.id;

            return (
              <div
                key={item.id}
                onMouseEnter={() => setHoveredSmallCardId(item.id)}
                onMouseLeave={() => setHoveredSmallCardId(null)}
                onClick={() => setActiveCardId(item.id)}
                style={getCardStyle(index, isAnyActive)}
                className={`will-change-transform w-full relative z-10 ${
                  isLastOddCard ? 'sm:col-span-2 sm:max-w-[340px] lg:col-span-1 lg:max-w-none' : ''
                }`}
              >
                <div
                  className="relative w-full min-h-[300px] sm:min-h-[330px] lg:min-h-[360px] aspect-[4/5] rounded-2xl border overflow-hidden cursor-pointer shadow-sm hover:shadow-lg active:scale-[0.98] bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${item.bgImage})`,
                    transform: isSmallHovered
                      ? `perspective(900px) rotateX(${mouseTilt.x}deg) rotateY(${mouseTilt.y}deg) scale(1.03)`
                      : 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)',
                    transition: 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 350ms ease',
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl bg-black/55 z-10"
                  />

                  {/* العنوان فقط يظهر عندما يكون الكارت غير نشط */}
                  <div className="relative z-20 h-full flex items-center justify-center text-center px-5">
                    <h2 className="text-[20px] leading-[34px] font-bold text-white drop-shadow">
                      {item.title}
                    </h2>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}