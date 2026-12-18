import { useEffect, useRef } from 'react';
import heroProduct from '../../assets/img/hero/hero-aloe.webp';

/*
  Luxury hero visual, "still life" style: one product on a travertine podium in front of
  a sand arch with soft leaf shadows (sunlight through a window), plus two matte spheres
  floating behind it. Everything except the product is CSS/SVG (0 KB of images).
  `data-depth` = how far a layer moves with the mouse (parallax).
*/
const SPHERES = [
  { cls: 'left-[23%] top-[20%] w-[17%]', from: '#F8F3EC', to: '#D9CBBA', depth: 10, delay: '0s' },
  { cls: 'right-[22%] top-[42%] w-[12%]', from: '#E3EEEA', to: '#9DBDB3', depth: 14, delay: '2s' },
];

// Soft shadows of long leaves falling on the arch (decorative).
function LeafShadows() {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full opacity-[0.13] mix-blend-multiply" aria-hidden="true">
      <defs>
        <filter id="hero-leaf-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <g fill="#3b3024" filter="url(#hero-leaf-blur)">
        <path d="M-40 120 C 80 110, 200 60, 330 -30 C 210 90, 90 140, -40 150 Z" />
        <path d="M-30 210 C 90 190, 220 150, 360 60 C 230 180, 100 230, -30 240 Z" />
        <path d="M420 300 C 320 290, 210 250, 120 170 C 220 280, 320 320, 420 330 Z" />
        <path d="M430 400 C 330 380, 240 340, 160 270 C 250 380, 340 420, 430 430 Z" />
        <path d="M-50 330 C 60 320, 150 300, 240 250 C 150 330, 60 360, -50 360 Z" />
      </g>
    </svg>
  );
}

export default function HeroShowcase() {
  const stageRef = useRef(null);

  // Mouse parallax (fine pointers only, off with reduced motion)
  useEffect(() => {
    const stage = stageRef.current;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!stage || !finePointer || reduce) return undefined;
    const layers = stage.querySelectorAll('[data-depth]');

    const s = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };
    const tick = () => {
      s.x += (s.tx - s.x) * 0.08;
      s.y += (s.ty - s.y) * 0.08;
      layers.forEach((el) => {
        const d = Number(el.dataset.depth);
        el.style.transform = `translate3d(${(s.x * d).toFixed(2)}px, ${(s.y * d).toFixed(2)}px, 0)`;
      });
      s.raf = Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!s.raf) s.raf = requestAnimationFrame(tick); };
    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      s.tx = (e.clientX - r.left) / r.width - 0.5;
      s.ty = (e.clientY - r.top) / r.height - 0.5;
      kick();
    };
    const onLeave = () => { s.tx = 0; s.ty = 0; kick(); };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(s.raf);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={stageRef} className="relative w-full max-w-[330px] sm:max-w-[430px] lg:max-w-[540px] aspect-[1/1.08] mx-auto select-none">
      {/* Sand arch with leaf shadows */}
      <div data-depth={-4} aria-hidden="true" className="absolute left-[15%] top-0 w-[70%] h-[88%] will-change-transform">
        <div className="relative w-full h-full rounded-t-full overflow-hidden bg-gradient-to-b from-[#F1E9DF] via-[#EADFD2] to-[#DDCFBF] shadow-[inset_0_2px_0_rgb(255_255_255/0.7),0_40px_60px_-40px_rgb(70_50_30/0.35)]">
          <LeafShadows />
          {/* Window light */}
          <div className="absolute -top-[10%] left-[10%] w-[60%] h-[70%] rounded-full bg-white/40 blur-3xl" />
        </div>
      </div>

      {/* Matte spheres floating behind the product */}
      {SPHERES.map(({ cls, from, to, depth, delay }) => (
        <div key={cls} data-depth={depth} aria-hidden="true" className={`absolute z-[25] ${cls} aspect-square will-change-transform`}>
          <div
            className="hero-float w-full h-full rounded-full shadow-[0_18px_30px_-14px_rgb(70_50_30/0.45)]"
            style={{ animationDelay: delay, background: `radial-gradient(circle at 35% 30%, ${from} 0%, ${to} 100%)` }}
          />
        </div>
      ))}

      {/* Podium (same pink as the main button) */}
      <div aria-hidden="true" className="absolute left-1/2 bottom-[3%] -translate-x-1/2 w-[62%] z-20">
        <div className="relative h-[54px] sm:h-[68px]">
          <div className="absolute inset-x-0 bottom-0 h-full rounded-[50%] bg-gradient-to-b from-accent-600 to-accent-800 shadow-[0_30px_40px_-18px_rgb(216_34_116/0.55)]" />
          <div className="absolute inset-x-[2%] top-0 h-[60%] rounded-[50%] bg-gradient-to-b from-accent-400 to-accent-600 ring-1 ring-accent-300/60" />
        </div>
      </div>

      {/* The product (largest element on screen: loaded first) */}
      <div data-depth={5} className="absolute inset-x-0 top-[12%] bottom-[7.5%] z-30 flex items-end justify-center pointer-events-none will-change-transform">
        <img
          src={heroProduct}
          alt="جل الصبار للعناية بالبشرة"
          width="734"
          height="772"
          fetchPriority="high"
          decoding="async"
          draggable="false"
          className="hero-float h-full w-auto object-contain drop-shadow-[0_22px_22px_rgb(70_50_30/0.28)]"
        />
      </div>

    </div>
  );
}
