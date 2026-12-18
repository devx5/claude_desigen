import { useEffect, useRef } from 'react';
import heroCutout from '../../assets/img/New_folder/herocutout.webp';
import lcar from '../../assets/img/best_seler_img/lcar.webp';
import creem from '../../assets/img/best_seler_img/creem.webp';
import frute from '../../assets/img/best_seler_img/frute.webp';
import shia from '../../assets/img/best_seler_img/shia.webp';
import meso from '../../assets/img/best_seler_img/meso.webp';
import green from '../../assets/img/best_seler_img/green.webp';
import { STORE_SOCIAL } from '../../lib/social';
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from '../ui/SocialIcons';

const RING = [lcar, creem, frute, shia, meso, green];
const TAU = Math.PI * 2;

const CHIPS = [
  { href: STORE_SOCIAL.instagram, label: 'تابعنا على إنستجرام', Icon: InstagramIcon, color: 'text-[#E4405F]', pos: 'top-[6%] right-[2%]', delay: '0s' },
  { href: STORE_SOCIAL.facebook, label: 'انضم لصفحتنا على فيسبوك', Icon: FacebookIcon, color: 'text-[#1877F2]', pos: 'top-[38%] left-0', delay: '1.2s' },
  { href: STORE_SOCIAL.whatsapp, label: 'اسألنا على واتساب', Icon: WhatsAppIcon, color: 'text-[#25D366]', pos: 'bottom-[8%] right-[6%]', delay: '2.4s' },
];

/**
 * Product photos orbiting the hero product on the Y axis.
 * Drawn as a 2D projection (x = sin, depth = cos) so every card always faces the visitor,
 * and cards in front pass over the center product while cards behind go under it.
 * Runs on requestAnimationFrame and writes transforms straight to the DOM (no React re-renders),
 * and stops while the hero is off screen.
 *
 * Mouse: hovering slows it down, dragging spins it by hand (touch too). Reduced motion: static.
 */
export default function HeroOrbit() {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const s = { angle: 0.35, w: stage.clientWidth, h: stage.clientHeight, hover: false, drag: false, lastX: 0, velocity: 0, visible: true, raf: 0, last: 0 };

    const place = () => {
      const n = cardRefs.current.length;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const theta = s.angle + (i * TAU) / n;
        const depth = Math.cos(theta); // 1 = front, -1 = back
        const t = (depth + 1) / 2;
        const x = Math.sin(theta) * s.w * 0.4;
        const y = s.h * 0.08 + depth * s.h * 0.15; // orbit sits a bit low so the product stays clear
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(0.55 + 0.45 * t).toFixed(3)})`;
        el.style.zIndex = depth > 0.05 ? '30' : '10';
        el.style.opacity = (0.4 + 0.6 * t).toFixed(3);
        el.style.filter = `brightness(${(0.65 + 0.35 * t).toFixed(3)}) saturate(${(0.7 + 0.3 * t).toFixed(3)})`;
      });
    };

    const loop = (now) => {
      const dt = Math.min(0.05, (now - (s.last || now)) / 1000);
      s.last = now;
      if (!s.drag) {
        const speed = reduce ? 0 : s.hover ? 0.08 : 0.32; // radians per second
        s.angle += speed * dt + s.velocity;
        s.velocity *= 0.92; // throw inertia after a drag
        if (Math.abs(s.velocity) < 0.0002) s.velocity = 0;
      }
      place();
      s.raf = s.visible ? requestAnimationFrame(loop) : 0;
    };

    const ro = new ResizeObserver(() => {
      s.w = stage.clientWidth;
      s.h = stage.clientHeight;
      place();
    });
    ro.observe(stage);

    const io = new IntersectionObserver(([entry]) => {
      s.visible = entry.isIntersecting;
      if (s.visible && !s.raf) {
        s.last = 0;
        s.raf = requestAnimationFrame(loop);
      }
    });
    io.observe(stage);

    const onEnter = (e) => { if (e.pointerType === 'mouse') s.hover = true; };
    const onLeave = () => { s.hover = false; };
    const onDown = (e) => {
      if (e.target.closest('a')) return; // the social chips stay clickable
      s.drag = true;
      s.lastX = e.clientX;
      s.velocity = 0;
      stage.setPointerCapture(e.pointerId);
    };
    const onMove = (e) => {
      if (!s.drag) return;
      const dx = e.clientX - s.lastX;
      s.lastX = e.clientX;
      const delta = (dx / s.w) * Math.PI;
      s.angle += delta;
      s.velocity = delta * 0.6;
    };
    const onUp = () => { s.drag = false; };

    stage.addEventListener('pointerenter', onEnter);
    stage.addEventListener('pointerleave', onLeave);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);

    place();
    s.raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(s.raf);
      ro.disconnect();
      io.disconnect();
      stage.removeEventListener('pointerenter', onEnter);
      stage.removeEventListener('pointerleave', onLeave);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative w-full max-w-[340px] sm:max-w-[440px] lg:max-w-[580px] aspect-square mx-auto select-none cursor-grab active:cursor-grabbing touch-pan-y"
    >
      {/* Soft light behind the product */}
      <div aria-hidden="true" className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.85),rgb(255_255_255/0)_70%)]" />
      <div aria-hidden="true" className="absolute inset-[22%] rounded-full bg-accent-400/25 blur-3xl" />

      {/* The orbit line */}
      <div aria-hidden="true" className="absolute left-1/2 top-[58%] w-[88%] h-[34%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-white/60 shadow-[0_0_40px_rgb(255_255_255/0.35)]" />
      <div aria-hidden="true" className="absolute left-1/2 top-[58%] w-[70%] h-[24%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-dashed border-white/35" />

      {/* Orbiting product photos (decorative) */}
      {RING.map((src, i) => (
        <div
          key={src}
          ref={(el) => (cardRefs.current[i] = el)}
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 w-[19%] aspect-[3/4] rounded-2xl overflow-hidden bg-white shadow-xl ring-1 ring-white/70 will-change-transform"
        >
          <img src={src} alt="" loading="lazy" decoding="async" draggable="false" className="w-full h-full object-cover pointer-events-none" />
        </div>
      ))}

      {/* Main product in the middle (largest thing on screen: loaded first) */}
      <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
        <img
          src={heroCutout}
          alt="جل الصبار للعناية بالبشرة"
          width="768"
          height="1024"
          fetchPriority="high"
          decoding="async"
          draggable="false"
          className="hero-float h-[82%] w-auto object-contain drop-shadow-[0_30px_35px_rgb(16_20_38/0.35)]"
        />
      </div>

      {/* Follow us: glass chips floating over the image (tablet and desktop) */}
      {CHIPS.map(({ href, label, Icon, color, pos, delay }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`hero-chip hidden md:flex absolute z-40 ${pos} items-center gap-2 rounded-full bg-night/55 backdrop-blur-md border border-white/20 py-1.5 pr-1.5 pl-4 text-xs font-bold text-white shadow-lg hover:bg-night/75 hover:scale-105 transition`}
          style={{ animationDelay: delay }}
        >
          <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0">
            <Icon className={`w-4 h-4 ${color}`} />
          </span>
          {label}
        </a>
      ))}
    </div>
  );
}
