import React, { useEffect, useRef, useState } from 'react';
import heroCutout from '../assets/img/New_folder/herocutout.png';

export default function HeroSection() {
  const sectionRef = useRef(null);
  const imageRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [pulseActive, setPulseActive] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [imageTilt, setImageTilt] = useState({ x: 0, y: 0, moveX: 0, moveY: 0 });
  const [isImageHovered, setIsImageHovered] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const handleAnimationEnd = (e) => {
    if (e.animationName === 'heroSlowFadeUp') {
      setPulseActive(true);
    }
  };

  const handleImageMouseMove = (e) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    setImageTilt({
      x: -(ry * 14),
      y: rx * 14,
      moveX: rx * 10,
      moveY: ry * 10,
    });
  };

  const handleImageMouseLeave = () => {
    setImageTilt({ x: 0, y: 0, moveX: 0, moveY: 0 });
    setIsImageHovered(false);
  };

  return (
    <section
      ref={sectionRef}
      dir="rtl"
      className="relative w-full min-h-[88vh] overflow-hidden bg-gradient-to-b from-[#CFECF3] to-[#659287] flex items-center"
    >
      <style>{`
        @keyframes heroSlowFadeUp {
          0% {
            opacity: 0;
            transform: translate3d(0, 145px, 0) scale(0.9);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0) scale(1);
          }
        }

        @keyframes heroTextFadeIn {
          0% {
            opacity: 0;
            transform: translate3d(0, 44px, 0);
          }
          100% {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        @keyframes heroPulseScale {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          50% {
            transform: translate3d(0, -7px, 0) scale(1.075);
          }
        }

        @keyframes pureglowRipple {
          0% {
            transform: translate(-50%, -50%) scale(1);
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.55);
            opacity: 0.85;
          }
          70% {
            transform: translate(-50%, -50%) scale(1.55);
            box-shadow: 0 0 0 18px rgba(255, 255, 255, 0);
            opacity: 0.25;
          }
          100% {
            transform: translate(-50%, -50%) scale(1.7);
            box-shadow: 0 0 0 24px rgba(255, 255, 255, 0);
            opacity: 0;
          }
        }

        .hero-fade-up-slow {
          animation: heroSlowFadeUp 2.1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          will-change: transform, opacity;
        }

        .hero-text-fade {
          animation: heroTextFadeIn 1.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          will-change: transform, opacity;
        }

        .hero-pulse-scale {
          animation: heroPulseScale 3.8s cubic-bezier(0.37, 0, 0.63, 1) infinite;
          will-change: transform;
        }

        .video-ripple-ring {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 100%;
          height: 100%;
          border-radius: 9999px;
          animation: pureglowRipple 3s infinite ease-out;
          pointer-events: none;
        }

        .video-ripple-ring--delay-1 {
          animation-delay: 0.6s;
        }

        .video-ripple-ring--delay-2 {
          animation-delay: 0.9s;
        }
      `}</style>

      {/* حاوية المحتوى بنفس مساحة الهيرو سيكشن مع توسيع مساحة النص لليسار */}
      <div className="w-full mx-auto px-3 sm:px-6 lg:px-8 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 items-center justify-items-center lg:justify-items-stretch gap-4 lg:gap-6">
        {/* جانب الهوية بمساحة أوسع وحجم نص أكبر وحركة Fade In أبطأ بدون Scale */}
        <div
          className={`mx-auto lg:mx-0 mr-0 lg:mr-15 lg:col-span-5 text-center w-full space-y-6 order-2 lg:order-1 ${
            isVisible ? 'hero-text-fade' : 'opacity-0 translate-y-11'
          }`}
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-gray-900 leading-tight">
            جمالك يبدأ بعناية حقيقية
          </h1>
          <p className="text-xl sm:text-2xl xl:text-[28px] text-gray-600 leading-relaxed max-w-none w-full">
            نحن علامة متخصصة في منتجات العناية بالبشرة ومستحضرات التجميل المختارة بعناية، نجمع بين الجودة العالية والتركيبات اللطيفة لنمنحك تجربة يومية تعبر عن هويتك بثقة.
          </p>

          {/* زر تشغيل الفيديو والكلمة أسفل البراجراف بمسافة أوضح */}
          <div className="pt-8 sm:pt-10 mt-2 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setIsVideoOpen(true)}
              aria-label="تشغيل الفيديو التعريفي"
              className="relative w-15 h-15 rounded-full bg-[#1C1C1C] hover:bg-[#659287] text-white flex items-center justify-center shadow-lg transition-colors duration-300 cursor-pointer"
            >
              <span className="video-ripple-ring" />
              <span className="video-ripple-ring video-ripple-ring--delay-1" />
              <span className="video-ripple-ring video-ripple-ring--delay-2" />
              <i className="fa-solid fa-play text-base translate-x-[-1px] relative z-10"></i>
            </button>
            <span className="text-base sm:text-lg font-semibold text-gray-800">
              شاهد الفيديو التعريفي
            </span>
          </div>
        </div>

        {/* جانب الصورة المفرغة: النبض يقف عند الهوفر ويعود فور خروج الماوس */}
        <div className="mx-auto lg:mx-0 mr-0 lg:mr-18 lg:col-span-6 w-full min-h-[360px] sm:min-h-[480px] lg:min-h-[78vh] flex items-center justify-center lg:justify-end order-1 lg:order-2">
          <div
            onMouseEnter={() => setIsImageHovered(true)}
            onMouseMove={handleImageMouseMove}
            onMouseLeave={handleImageMouseLeave}
            className="mx-auto lg:mx-0 w-[96%] sm:w-[90%] md:w-[86%] lg:w-full max-w-[960px] max-h-[470px] sm:max-h-[590px] lg:max-h-[83vh] flex items-center justify-center lg:justify-end lg:-translate-x-8 xl:-translate-x-14 transition-transform duration-200 ease-out"
            style={{
              transform: isImageHovered
                ? `perspective(950px) translate3d(${imageTilt.moveX}px, ${imageTilt.moveY}px, 0) rotateX(${imageTilt.x}deg) rotateY(${imageTilt.y}deg) scale(1.03)`
                : 'perspective(950px) translate3d(0px, 0px, 0) rotateX(0deg) rotateY(0deg) scale(1)',
            }}
          >
            <div
              className={`w-full flex items-center justify-center lg:justify-end ${
                pulseActive ? 'hero-pulse-scale' : ''
              }`}
              style={{
                animationPlayState: isImageHovered ? 'paused' : 'running',
              }}
            >
              <img
                ref={imageRef}
                src={heroCutout}
                alt="منتجات العناية بالبشرة والتجميل"
                onAnimationEnd={handleAnimationEnd}
                className={`w-full h-auto max-h-[470px] sm:max-h-[590px] lg:max-h-[83vh] object-contain select-none ${
                  isVisible ? 'hero-fade-up-slow' : 'opacity-0 translate-y-28 scale-95'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* نافذة معاينة الفيديو عند الضغط */}
      {isVideoOpen && (
        <div
          onClick={() => setIsVideoOpen(false)}
          className="fixed inset-0 z-[1050] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 "
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-2xl space-y-4 text-right"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold text-gray-900">الفيديو التعريفي</h2>
              <button
                type="button"
                onClick={() => setIsVideoOpen(false)}
                className="text-gray-500 hover:text-gray-900 p-1 cursor-pointer"
              >
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            <div className="aspect-video w-full rounded-xl bg-gray-900 text-white flex items-center justify-center text-sm">
              {/* ضع هنا عنصر <video> أو <iframe> الخاص بالفيديو */}
              <span>أضف رابط الفيديو هنا</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}