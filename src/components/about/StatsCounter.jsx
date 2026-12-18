import { useEffect, useRef, useState } from 'react';

const stats = [
  { id: 1, number: '+50,000', label: 'عميلة أبدت رضاها', icon: '🛍️' },
  { id: 2, number: '+1,200', label: 'منتج أصلي متوفر', icon: '✨' },
  { id: 3, number: '99%', label: 'نسبة التقييمات الإيجابية', icon: '⭐' },
  { id: 4, number: '24/7', label: 'دعم واستشارات مجانية', icon: '💬' },
];

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * One rolling digit (slot machine): a column of 0-9 repeated several times.
 * When `run` turns true it slides to the target digit in the last round,
 * fast at first and slowing down at the end (with a small settle bounce).
 */
function RollingDigit({ digit, run, loops, duration, delay }) {
  const column = Array.from({ length: loops + 1 }, () => DIGITS).flat();
  const target = loops * 10 + digit;

  return (
    <span className="relative inline-block h-[1em] overflow-hidden align-top" aria-hidden="true">
      <span
        className="flex flex-col"
        style={{
          transform: `translate3d(0, ${run ? -target : 0}em, 0)`,
          transition: run ? `transform ${duration}ms cubic-bezier(0.16, 0.84, 0.3, 1.06) ${delay}ms` : 'none',
          willChange: 'transform',
        }}
      >
        {column.map((d, i) => (
          <span key={i} className="block h-[1em] leading-none">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Splits "+50,000" into rolling digits and fixed symbols. */
function RollingNumber({ value, run, baseDelay = 0 }) {
  let digitIndex = 0;

  return (
    // dir="ltr": the page is RTL, without this "+50,000" would render backwards
    <span dir="ltr" className="inline-flex items-start leading-none tabular-nums" aria-label={value}>
      {[...value].map((ch, i) => {
        if (!/\d/.test(ch)) {
          return (
            <span key={i} aria-hidden="true" className="inline-block h-[1em] leading-none">
              {ch}
            </span>
          );
        }
        const n = digitIndex++;
        return (
          <RollingDigit
            key={i}
            digit={Number(ch)}
            run={run}
            loops={2 + n} // each next digit spins one more round
            duration={1400 + n * 220} // and lands a little later: left to right
            delay={baseDelay}
          />
        );
      })}
    </span>
  );
}

export default function StatsCounter() {
  const sectionRef = useRef(null);
  const [run, setRun] = useState(false);

  // Start once, when the section scrolls into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRun(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-12 bg-gradient-to-b from-brand-light to-brand-500 text-white relative overflow-hidden "
    >
      {/* خلفية جمالية */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {stats.map((stat, index) => (
            <div
              key={stat.id}
              className="p-6 rounded-2xl bg-white/.5 backdrop-blur-md border border-white/20 hover:bg-white/15 active:bg-white/15 transition duration-300"
            >
              <span className="text-2xl mb-2 block">{stat.icon}</span>
              <p className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-1">
                <RollingNumber value={stat.number} run={run} baseDelay={index * 150} />
              </p>
              <p className="text-xs sm:text-sm text-pink-100 font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
