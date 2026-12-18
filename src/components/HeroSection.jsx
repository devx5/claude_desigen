import { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, X, ArrowLeft } from 'lucide-react';
import heroCutout from '../assets/img/New_folder/herocutout.webp';

export default function HeroSection() {
  const imageRef = useRef(null);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [imageTilt, setImageTilt] = useState({ x: 0, y: 0, moveX: 0, moveY: 0 });
  const [isImageHovered, setIsImageHovered] = useState(false);

  // Close the video with Escape
  useEffect(() => {
    if (!isVideoOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setIsVideoOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isVideoOpen]);

  const handleImageMouseMove = (e) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    setImageTilt({ x: -(ry * 12), y: rx * 12, moveX: rx * 8, moveY: ry * 8 });
  };

  const handleImageMouseLeave = () => {
    setImageTilt({ x: 0, y: 0, moveX: 0, moveY: 0 });
    setIsImageHovered(false);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-light to-brand-500">
      {/*
        Performance: the text and image are visible from the first paint (no opacity:0 start),
        so the browser can count the hero as painted right away (LCP).
        The animations are transform-only.
      */}
      <style>{`
        @keyframes heroRise {
          from { transform: translate3d(0, 24px, 0); }
          to { transform: translate3d(0, 0, 0); }
        }
        @keyframes heroFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -10px, 0); }
        }
        @keyframes heroRipple {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.7); opacity: 0; }
        }
        .hero-rise { animation: heroRise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .hero-float { animation: heroFloat 4s ease-in-out 1s infinite; }
        .hero-ripple {
          position: absolute; inset: 0; border-radius: 9999px;
          border: 2px solid rgb(255 255 255 / 0.7);
          animation: heroRipple 2.4s ease-out infinite; pointer-events: none;
        }
        .hero-ripple--late { animation-delay: 0.8s; }
      `}</style>

      <div className="container-page grid grid-cols-1 lg:grid-cols-2 items-center gap-6 lg:gap-12 pt-8 pb-10 md:pt-12 md:pb-16 lg:min-h-[calc(100vh-80px)] lg:max-h-[860px]">
        {/* Text: first on mobile so the message and buttons are above the fold */}
        <div className="hero-rise flex flex-col items-center lg:items-start text-center lg:text-start gap-5">
          <span className="inline-block rounded-full bg-white/80 border border-white px-4 py-1 text-sm font-semibold text-brand-700">
            منتجات أصلية • توصيل لكل المحافظات
          </span>

          <h1 className="text-display">جمالك يبدأ بعناية حقيقية</h1>

          <p className="text-body !text-gray-600 md:!text-lg max-w-xl">
            منتجات عناية بالبشرة ومستحضرات تجميل مختارة بعناية، تجمع بين الجودة العالية والتركيبات اللطيفة
            لتمنحك تجربة يومية تعبّر عن هويتك بثقة.
          </p>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-5 pt-1">
            <Link to="/all-products" className="btn btn-primary shadow-lg shadow-pink-600/20">
              <span>تسوقي الآن</span>
              <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => setIsVideoOpen(true)}
              className="group inline-flex items-center gap-3 font-semibold text-gray-800 cursor-pointer"
            >
              <span className="relative w-12 h-12 rounded-full bg-night group-hover:bg-brand-500 text-white flex items-center justify-center shadow-lg transition-colors duration-300">
                <span className="hero-ripple" aria-hidden="true" />
                <span className="hero-ripple hero-ripple--late" aria-hidden="true" />
                <Play aria-hidden="true" className="w-4 h-4 fill-current relative z-10" />
              </span>
              <span>شاهد الفيديو التعريفي</span>
            </button>
          </div>
        </div>

        {/* Product image: loaded with high priority because it is the largest thing on the first screen */}
        <div className="flex items-center justify-center">
          <div
            onMouseEnter={() => setIsImageHovered(true)}
            onMouseMove={handleImageMouseMove}
            onMouseLeave={handleImageMouseLeave}
            className="transition-transform duration-200 ease-out"
            style={{
              transform: isImageHovered
                ? `perspective(950px) translate3d(${imageTilt.moveX}px, ${imageTilt.moveY}px, 0) rotateX(${imageTilt.x}deg) rotateY(${imageTilt.y}deg) scale(1.03)`
                : undefined,
            }}
          >
            <div className="hero-float" style={{ animationPlayState: isImageHovered ? 'paused' : 'running' }}>
              <img
                ref={imageRef}
                src={heroCutout}
                alt="جل الصبار للعناية بالبشرة"
                width="768"
                height="1024"
                fetchPriority="high"
                decoding="async"
                className="w-auto h-auto max-h-[300px] sm:max-h-[420px] lg:max-h-[620px] object-contain select-none drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Video modal */}
      {isVideoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hero-video-title"
          onClick={() => setIsVideoOpen(false)}
          className="fixed inset-0 z-[1050] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h2 id="hero-video-title" className="text-lg font-bold text-gray-900">
                الفيديو التعريفي
              </h2>
              <button
                type="button"
                onClick={() => setIsVideoOpen(false)}
                aria-label="إغلاق"
                className="text-gray-500 hover:text-gray-900 p-2 cursor-pointer"
              >
                <X aria-hidden="true" className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video w-full rounded-xl bg-gray-900 text-white flex items-center justify-center text-sm">
              {/* ضع هنا عنصر <video preload="none"> أو <iframe loading="lazy"> */}
              <span>أضف رابط الفيديو هنا</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
