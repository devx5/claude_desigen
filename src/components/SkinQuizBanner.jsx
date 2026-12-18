import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';

export default function SkinQuizBanner() {
  return (
    <section className="section bg-gradient-to-b from-brand-500 to-brand-light">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] px-6 py-10 md:px-12 md:py-14 text-black shadow-xl">
          <div
            aria-hidden="true"
            className="absolute -top-20 -left-20 w-64 h-64 rounded-full blur-2xl pointer-events-none"
          />
          <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center gap-4">
            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white/20 border border-white/30 text-sm font-semibold text-black">
              <Sparkles aria-hidden="true" className="w-4 h-4" />
              مستشار التجميل الذكي
            </span>

            <h2 className="text-section-title !text-black">مُحتارة في اختيار الروتين المناسب لبشرتك؟</h2>

            <p className="text-black text-base md:text-lg leading-relaxed">
              أجيبي عن 4 أسئلة بسيطة خلال دقيقة واحدة، وسنرشّح لكِ المنتجات المناسبة لاحتياج بشرتك بدقة.
            </p>

            <Link to="/cosmetics_guide" className="btn mt-2 bg-pink-600 text-white shadow-lg hover:bg-pink-50 hover:text-black hover:scale-105 transition-all duration-300">
              <span>ابدأي اختبار البشرة الآن</span>
              <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
