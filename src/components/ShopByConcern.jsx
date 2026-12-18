import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import acneImg from '../assets/img/icon/acne.webp';
import droughtImg from '../assets/img/icon/drought.webp';
import witImg from '../assets/img/icon/wit.webp';
import hairlessImg from '../assets/img/icon/hairless.webp';
import { getSafeImageUrl } from '../lib/safeImageUrl';
import SectionHeading from './ui/SectionHeading';


const concerns = [
  {
    id: 1,
    title: 'حب الشباب والعيوب',
    description: 'تنقية وتنظيف عميق للبشرة',
    bgImage: acneImg,
  },
  {
    id: 2,
    title: 'الجفاف والترطيب',
    description: 'استعادة النضارة والنعومة',
    bgImage: droughtImg,
  },
  {
    id: 3,
    title: 'الهالات والتفتيح',
    description: 'توحيد لون البشرة والإشراق',
    bgImage: witImg,
  },
  {
    id: 4,
    title: 'تساقط وتقوية الشعر',
    description: 'تغذية البصيلات وتكثيف الشعر',
    bgImage: hairlessImg,
  },
];

export default function ShopByConcern() {
  const sectionRef = useRef(null);
  const [isVisibleToUser, setIsVisibleToUser] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });

  // لا تبدأ الحركة إلا عندما يصل السيكشن ويكون مرئيًا للمستخدم بوضوح
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisibleToUser(entry.isIntersecting);
      },
      {
        threshold: 0.25,
        rootMargin: '0px 0px -8% 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // حساب تقدم الحركة مع الاسكرول بعد وصول السيكشن لرؤية المستخدم
  useEffect(() => {
    if (!isVisibleToUser) return;

    let rafId = null;

    const updateScrollProgress = () => {
      rafId = null;
      const node = sectionRef.current;
      if (!node) return;

      const rect = node.getBoundingClientRect();
      const windowHeight = window.innerHeight || 1;

      const start = windowHeight * 0.85;
      const end = windowHeight * 0.2;
      const rawProgress = (start - rect.top) / (start - end);
      const clamped = Math.max(0, Math.min(1, rawProgress));

      setScrollProgress(clamped);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollProgress);
      }
    };

    updateScrollProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isVisibleToUser]);

  // الربط بحركة الماوس
  const handleMouseMove = (e) => {
    if (!sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;

    setMouseTilt({
      x: -(relY * 10),
      y: relX * 10,
    });
  };

  const handleMouseLeave = () => {
    setMouseTilt({ x: 0, y: 0 });
  };

  // كل مربعين فوق بعض (0 و1 معًا، ثم 2 و3 معًا) يدخلان من خارج الشاشة بدوران وفيد-إن
  const getPairProgress = (index) => {
    if (!isVisibleToUser) return 0;
    const pairIndex = Math.floor(index / 2);
    const pairStart = pairIndex * 0.25;
    const pairDuration = 0.75;
    const localP = (scrollProgress - pairStart) / pairDuration;
    return Math.max(0, Math.min(1, localP));
  };

  const getScrollCardStyle = (index) => {
    const p = getPairProgress(index);
    const inv = 1 - p;

    const isEven = index % 2 === 0;
    const isTopPair = index < 2;

    const xPercent = (isEven ? 115 : -115) * inv;
    const yPx = (isTopPair ? -35 : 35) * inv;
    const rotateDeg = (isEven ? -24 : 24) * inv;
    const scale = 0.88 + 0.12 * p;

    return {
      transform: `translate3d(${xPercent}%, ${yPx}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
      opacity: p,
      transition: 'transform 1100ms cubic-bezier(0.22, 1, 0.36, 1), opacity 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
    };
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="section overflow-x-clip bg-gradient-to-b from-brand-light to-brand-500"
    >
     <div className="container-page">
      <div className="panel">
        <SectionHeading
          title="تسوقي حسب احتياج بشرتك وشعرك"
          subtitle="اختاري المشكلة التي ترغبين في علاجها واكتشفي المنتجات المخصصة لها"
        />

        {/* موبايل: كارت واحد ظاهر | تابلت/شاشات متوسطة: 2 أعمدة (4 كروت في مربعين فوق بعض) | ديسكتوب: 4 كروت في صف */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {concerns.map((item, index) => {
            const safeBgImage = getSafeImageUrl(item.bgImage, '');
            const safeTitle = String(item.title || 'احتياج');
            const safeDescription = String(item.description || '');
            const scrollStyle = getScrollCardStyle(index);

            return (
              <div
                key={item.id ?? `concern-${index}`}
                style={scrollStyle}
                className="will-change-transform"
              >
                <Link
                  to="/all-products"
                  aria-label={safeTitle}
                  className="relative group block aspect-square rounded-2xl border border-white/70 overflow-hidden cursor-pointer shadow-sm hover:shadow-md active:shadow-md bg-gray-100"
                  style={{
                    transform: `perspective(900px) rotateX(${mouseTilt.x}deg) rotateY(${mouseTilt.y}deg)`,
                    transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 500ms ease',
                  }}
                >
                  {safeBgImage && (
                    <img
                      src={safeBgImage}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}

                  {/* العنوان ظاهر دايماً (مهم للموبايل: مفيش hover على اللمس) */}
                  <div className="absolute inset-x-0 bottom-0 z-[5] bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 sm:p-4 pt-10 transition-opacity duration-500 group-hover:opacity-0">
                    <h3 className="text-white font-bold text-sm sm:text-lg leading-snug">{safeTitle}</h3>
                  </div>

                  {/* طبقة التعتيم المنزلقة من الأعلى للأسفل (feature-one__img::before) */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-2xl bg-black/80 opacity-0 -translate-y-full group-hover:opacity-100 group-hover:translate-y-0 group-active:opacity-100 group-active:translate-y-0 transition-all duration-1000 ease-in-out z-10"
                  />

                  {/* المحتوى النصي والزر الصاعد من الأسفل للمنتصف (feature-one__content) */}
                  <div className="absolute inset-0 z-20 hidden sm:flex flex-col items-center justify-center text-center px-5 py-8 opacity-0 translate-y-[50px] group-hover:opacity-100 group-hover:translate-y-0 group-active:opacity-100 group-active:translate-y-0 transition-all duration-1000 ease-in-out">
                    <p className="text-lg font-bold text-white pb-2">{safeTitle}</p>

                    <p className="text-white/80 text-sm pb-5">
                      {safeDescription}
                    </p>

                    <div>
                      <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white text-night group-hover:bg-brand-500 group-hover:text-white text-sm font-bold transition-all duration-500">
                        <span>استكشفي المنتجات</span>
                        <span aria-hidden="true">&#8592;</span>
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
     </div>
    </section>
  );
}