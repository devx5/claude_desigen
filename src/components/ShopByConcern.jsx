import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import acneImg from '../assets/img/icon/acne.webp';
import droughtImg from '../assets/img/icon/drought.webp';
import witImg from '../assets/img/icon/wit.webp';
import hairlessImg from '../assets/img/icon/hairless.webp';
import SectionHeading from './ui/SectionHeading';
import { STORE_CONCERNS, concernLink } from '../lib/catalog';

// Card image per concern slug. Titles, descriptions and filters live in lib/catalog.js.
const CONCERN_IMAGES = {
  acne: acneImg,
  dryness: droughtImg,
  brightening: witImg,
  'hair-loss': hairlessImg,
};

const concerns = STORE_CONCERNS.filter((c) => CONCERN_IMAGES[c.slug]).map((c) => ({
  ...c,
  image: CONCERN_IMAGES[c.slug],
  to: concernLink(c),
}));

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Scroll entrance: cards come in from the sides in pairs (0+1, then 2+3), rotating and fading in,
 * tied to how far the section has scrolled into view.
 * Written straight to the DOM in requestAnimationFrame, so scrolling never re-renders React.
 */
function entranceStyle(index, progress) {
  const pairStart = Math.floor(index / 2) * 0.25;
  const p = Math.max(0, Math.min(1, (progress - pairStart) / 0.75));
  const inv = 1 - p;
  const isEven = index % 2 === 0;
  const isTopPair = index < 2;
  return {
    transform: `translate3d(${(isEven ? 115 : -115) * inv}%, ${(isTopPair ? -35 : 35) * inv}px, 0) rotate(${(isEven ? -24 : 24) * inv}deg) scale(${0.88 + 0.12 * p})`,
    opacity: String(p),
  };
}

// Tilt only the card under the mouse, written to the element directly.
function tiltCard(e) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const rx = (e.clientX - r.left) / r.width - 0.5;
  const ry = (e.clientY - r.top) / r.height - 0.5;
  el.style.transform = `perspective(900px) rotateX(${(-ry * 10).toFixed(2)}deg) rotateY(${(rx * 10).toFixed(2)}deg) translateY(-4px)`;
}
function resetTilt(e) {
  e.currentTarget.style.transform = '';
}

export default function ShopByConcern() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const cards = [...section.querySelectorAll('[data-concern-card]')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const apply = (progress) => {
      cards.forEach((card, i) => {
        const s = entranceStyle(i, progress);
        card.style.transform = s.transform;
        card.style.opacity = s.opacity;
      });
    };

    // Reduced motion: cards are simply there, no flying in.
    if (reduced) {
      cards.forEach((card) => {
        card.style.transform = '';
        card.style.opacity = '1';
        card.style.transition = 'none';
      });
      return undefined;
    }

    let rafId = 0;
    let listening = false;

    const update = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const start = vh * 0.85;
      const end = vh * 0.2;
      apply(Math.max(0, Math.min(1, (start - rect.top) / (start - end))));
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };
    const listen = (on) => {
      if (on === listening) return;
      listening = on;
      const fn = on ? 'addEventListener' : 'removeEventListener';
      window[fn]('scroll', onScroll, { passive: true });
      window[fn]('resize', onScroll, { passive: true });
    };

    // Only follow the scroll while the section is near the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        listen(entry.isIntersecting);
        if (entry.isIntersecting) onScroll();
      },
      { rootMargin: '10% 0px 10% 0px' }
    );
    update();
    observer.observe(section);

    return () => {
      observer.disconnect();
      listen(false);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section ref={sectionRef} className="section overflow-x-clip bg-gradient-to-b from-brand-light to-brand-500">
      <div className="container-page">
        <div className="panel">
          <SectionHeading
            title="تسوقي حسب احتياج بشرتك وشعرك"
            subtitle="اختاري المشكلة التي ترغبين في علاجها واكتشفي المنتجات المخصصة لها"
          />

          {/* Mobile and tablet: 2 columns | desktop: 4 in a row. Details are always visible (no hover needed). */}
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {concerns.map((item, index) => {
              const initial = entranceStyle(index, 0);
              return (
                <li
                  key={item.slug}
                  data-concern-card
                  className="will-change-transform"
                  style={{
                    transform: initial.transform,
                    opacity: initial.opacity,
                    transition: `transform 1100ms ${EASE}, opacity 1100ms ${EASE}`,
                  }}
                >
                  <Link
                    to={item.to}
                    onMouseMove={tiltCard}
                    onMouseLeave={resetTilt}
                    className="group flex flex-col h-full rounded-2xl overflow-hidden bg-white border border-white/70 shadow-sm hover:shadow-xl focus-visible:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
                    style={{ transition: `transform 500ms ${EASE}, box-shadow 500ms ease` }}
                  >
                    <div className="relative aspect-square overflow-hidden bg-gray-100">
                      <img
                        src={item.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable="false"
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 group-focus-visible:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      />
                    </div>

                    <div className="flex flex-col flex-grow p-3 sm:p-5 text-start">
                      <h3 className="font-bold text-gray-900 text-sm sm:text-lg leading-snug group-hover:text-accent-600 transition-colors duration-300">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-gray-500 leading-relaxed line-clamp-2">{item.description}</p>
                      <span className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-accent-600">
                        تسوقي الآن
                        <ArrowLeft
                          aria-hidden="true"
                          className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1 group-focus-visible:-translate-x-1"
                        />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
