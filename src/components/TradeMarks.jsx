import SectionHeading from './ui/SectionHeading';

const brands = [
  { id: 1, name: 'ESSENCE' },
  { id: 2, name: 'MAYBELLINE' },
  { id: 3, name: "L'OREAL" },
  { id: 4, name: 'MAC' },
  { id: 5, name: 'THE BODY SHOP' },
  { id: 6, name: 'CERAVE' },
];

export default function TradeMarks() {
  // Two copies so the strip loops without a gap
  const repeatedBrands = [...brands, ...brands];

  return (
    <section className="section">
      <div className="container-page">
        <SectionHeading title="ماركات عالمية نثق بها" />
        <div
          className="relative overflow-hidden rounded-[var(--radius-card)] py-2"
          style={{
            maskImage: 'linear-gradient(to left, transparent, black 8%, black 92%, transparent)',
            WebkitMaskImage: 'linear-gradient(to left, transparent, black 8%, black 92%, transparent)',
          }}
        >
          {/* dir="ltr" keeps the scroll math simple; the brand names are Latin */}
          <ul dir="ltr" className="flex w-max marquee-track">
            {repeatedBrands.map((brand, index) => (
              <li
                key={`${brand.id}-${index}`}
                aria-hidden={index >= brands.length ? 'true' : undefined}
                className="me-4 sm:me-6 w-36 sm:w-48 h-16 sm:h-20 bg-white rounded-2xl border border-gray-200 flex items-center justify-center font-bold text-gray-700 text-sm sm:text-base shadow-sm hover:border-accent-500 hover:text-accent-600 transition-colors shrink-0 select-none"
              >
                {brand.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <style>{`
        @keyframes brand-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .marquee-track { animation: brand-marquee 30s linear infinite; }
        .marquee-track:hover { animation-play-state: paused; }
      `}</style>
    </section>
  );
}
