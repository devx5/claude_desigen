import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, X, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';
import HeroShowcase from './hero/HeroShowcase';
import { STORE_SOCIAL } from '../lib/social';
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from './ui/SocialIcons';

export default function HeroSection() {
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  // Close the video with Escape
  useEffect(() => {
    if (!isVideoOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setIsVideoOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isVideoOpen]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-light to-brand-500">
      {/* Big blurred color fields for depth (decorative) */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-white/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 right-[-10%] w-[560px] h-[560px] rounded-full bg-accent-300/20 blur-3xl" />

      <div className="relative container-page grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16 pt-10 pb-14 md:pt-14 md:pb-20 lg:min-h-[calc(100vh-80px)] lg:max-h-[880px]">
        {/* Text: first on mobile so the message and buttons are above the fold */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-start">
          <span className="hero-drop hero-badge relative inline-flex items-center gap-2 sm:gap-3 rounded-full bg-accent-600 px-4 sm:px-5 py-2 text-xs sm:text-sm font-extrabold text-white overflow-hidden">
            <ShieldCheck aria-hidden="true" className="w-4 h-4" />
            منتجات أصلية 100٪
            <span aria-hidden="true" className="w-1 h-1 rounded-full bg-white/70" />
            <Truck aria-hidden="true" className="w-4 h-4" />
            توصيل لكل المحافظات
          </span>

          <h1 className="hero-drop text-display mt-6 md:mt-7" style={{ animationDelay: '0.15s' }}>
            جمالك يبدأ <span className="text-accent-600">بعناية حقيقية</span>
          </h1>

          <p className="hero-lift text-body !text-gray-600 md:!text-lg !leading-[1.9] max-w-xl mt-4 md:mt-5" style={{ animationDelay: '0.35s' }}>
            منتجات عناية بالبشرة ومستحضرات تجميل مختارة بعناية، تجمع بين الجودة العالية والتركيبات اللطيفة
            لتمنحك تجربة يومية تعبّر عن هويتك بثقة.
          </p>

          <div className="hero-lift flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-4 mt-8 md:mt-10" style={{ animationDelay: '0.5s' }}>
            <Link to="/all-products" className="btn btn-primary shadow-lg shadow-accent-600/25">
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
                <Play aria-hidden="true" className="w-4 h-4 fill-current relative z-10" />
              </span>
              <span>شاهد الفيديو التعريفي</span>
            </button>
          </div>

          {/* Follow us on mobile (on bigger screens the chip floats over the image) */}
          <div className="hero-lift md:hidden flex items-center gap-2.5 mt-7 text-xs font-bold text-gray-700" style={{ animationDelay: '0.6s' }}>
            <span>تابعنا</span>
            {[
              [STORE_SOCIAL.instagram, 'إنستجرام', InstagramIcon, 'text-[#E4405F]'],
              [STORE_SOCIAL.facebook, 'فيسبوك', FacebookIcon, 'text-[#1877F2]'],
              [STORE_SOCIAL.whatsapp, 'واتساب', WhatsAppIcon, 'text-[#25D366]'],
            ].map(([href, name, Icon, color]) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}
                className="w-10 h-10 rounded-full bg-white/80 backdrop-blur border border-white shadow-sm flex items-center justify-center active:scale-90 transition">
                <Icon className={`w-[18px] h-[18px] ${color}`} />
              </a>
            ))}
          </div>
        </div>

        {/* Product image part */}
        <div className="hero-slide" style={{ animationDelay: '0.25s' }}>
          <HeroShowcase />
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
