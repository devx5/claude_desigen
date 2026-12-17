import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';

export default function SkinQuizBanner() {
  return (
    <section className="section">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-gradient-to-l from-brand-600 to-brand-400 px-6 py-10 md:px-12 md:py-14 text-white shadow-lg">
          <div
            aria-hidden="true"
            className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none"
          />
          <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center gap-4">
            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white/20 border border-white/30 text-sm font-semibold">
              <Sparkles aria-hidden="true" className="w-4 h-4" />
              مستشار التجميل الذكي
            </span>

            <h2 className="text-section-title !text-white">مُحتارة في اختيار الروتين المناسب لبشرتك؟</h2>

            <p className="text-white/90 text-base md:text-lg leading-relaxed">
              أجيبي عن 4 أسئلة بسيطة خلال دقيقة واحدة، وسنرشّح لكِ المنتجات المناسبة لاحتياج بشرتك بدقة.
            </p>

            <Link to="/cosmetics_guide" className="btn btn-primary mt-2 shadow-lg">
              <span>ابدأي اختبار البشرة الآن</span>
              <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
