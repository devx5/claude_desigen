import { useEffect, useRef, useState } from 'react';
import { ShoppingBag, Sparkles, Star, MessageCircle } from 'lucide-react';
import RollingNumber from '../ui/RollingNumber';
import { getPublicStats, formatCount, formatPercent, STATS_ENDPOINT_READY, STATS_FALLBACK } from '../../services/stats';
import { isCancelled } from '../../lib/api';

// The numbers come from services/stats (counted by the server once a day, cached). Labels and icons stay here.
function buildStats(s) {
  return [
    { id: 1, number: formatCount(s.customers), label: 'عميلة أبدت رضاها', Icon: ShoppingBag },
    { id: 2, number: formatCount(s.products), label: 'منتج أصلي متوفر', Icon: Sparkles },
    { id: 3, number: formatPercent(s.positive_percent), label: 'نسبة التقييمات الإيجابية', Icon: Star },
    { id: 4, number: s.support_hours || '24/7', label: 'دعم عبر واتساب', Icon: MessageCircle },
  ];
}

export default function StatsCounter() {
  const sectionRef = useRef(null);
  const [run, setRun] = useState(false);
  const [data, setData] = useState(STATS_ENDPOINT_READY ? null : STATS_FALLBACK);

  useEffect(() => {
    if (!STATS_ENDPOINT_READY) return undefined;
    const controller = new AbortController();
    getPublicStats({ signal: controller.signal })
      .then(setData)
      .catch((err) => {
        if (!isCancelled(err)) setData(STATS_FALLBACK);
      });
    return () => controller.abort();
  }, []);

  const stats = data ? buildStats(data) : [];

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
              className="p-6 rounded-2xl bg-white/70 backdrop-blur-md border border-white/60 shadow-[0_20px_50px_-30px_rgba(30,60,50,0.5)] hover:bg-white/85 active:bg-white/85 transition duration-300"
            >
              <stat.Icon className="mx-auto mb-3 h-7 w-7 text-accent-600" strokeWidth={1.5} aria-hidden="true" />
              <p className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight mb-1 text-gray-900">
                <RollingNumber value={stat.number} run={run} baseDelay={index * 150} />
              </p>
              <p className="text-xs sm:text-sm text-gray-600 font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
