import SectionHeading from './ui/SectionHeading';

const brands = [
  { id: 1, name: 'ESSENCE' },
  { id: 2, name: 'MAYBELLINE' },
  { id: 3, name: "L'OREAL" },
  { id: 4, name: 'MAC' },
  { id: 5, name: 'THE BODY SHOP' },
  { id: 6, name: 'CERAVE' },
];

// One "half" of the strip: the brands twice (~2600px on desktop), wider than any screen,
// so the strip is always full.
const HALF = [...brands, ...brands];

function BrandGroup({ hidden = false }) {
  return (
    <ul className="flex shrink-0" aria-hidden={hidden ? 'true' : undefined}>
      {HALF.map((brand, index) => (
        <li
          key={`${brand.id}-${index}`}
          // margin on EVERY card (no flex gap), so both halves have the exact same width
          // and moving by -50% lands exactly on the start of the second half: a seamless loop.
          className="me-4 sm:me-6 w-36 sm:w-48 h-20 sm:h-24 bg-white rounded-2xl border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-sm sm:text-base shadow-sm hover:shadow-md active:shadow-md hover:border-pink-500 active:border-pink-500 hover:text-pink-600 active:text-pink-600 transition cursor-pointer shrink-0 select-none transform hover:-translate-y-1"
        >
          {brand.name}
        </li>
      ))}
    </ul>
  );
}

export default function TradeMarks() {
  return (
    <section className="section bg-gradient-to-b from-brand-500 to-brand-light overflow-hidden">
      <div className="container-page">
        <SectionHeading title="ماركات عالمية نثق بها" />
        {/* dir="ltr" on the BOX (not only the track): in an RTL page the wide track would be
            pinned to the right edge, and sliding it left would leave an empty gap. */}
        <div dir="ltr" className="relative w-full overflow-hidden py-10 bg-white/30 rounded-2xl border border-slate-200 shadow-lg">
          <div className="flex w-max marquee-track">
            <BrandGroup />
            <BrandGroup hidden />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes brand-marquee {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        .marquee-track {
          animation: brand-marquee 26s linear infinite;
          will-change: transform;
        }
        .marquee-track:hover { animation-play-state: paused; }
      `}</style>
    </section>
  );
}
