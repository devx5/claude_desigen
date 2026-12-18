import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { QUESTIONS } from '../lib/skinQuiz';

// The quiz's first question, asked right here: one tap starts the quiz at question 2.
const firstQuestion = QUESTIONS[0];

export default function SkinQuizBanner() {
  return (
    <section className="section bg-gradient-to-b from-brand-500 to-brand-light">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[var(--radius-card)] px-6 py-10 md:px-12 md:py-14 text-black shadow-xl">
          <div className="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center gap-4">
            <span className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-white/20 border border-white/30 text-sm font-semibold text-black">
              <Sparkles aria-hidden="true" className="w-4 h-4" />
              اختبار البشرة • دقيقة واحدة
            </span>

            <h2 className="text-section-title !text-black">مُحتارة في اختيار الروتين المناسب لبشرتك؟</h2>

            <p className="text-black text-base md:text-lg leading-relaxed">
              جاوبي على أسئلة بسيطة وهنرتبلك روتين خطوة بخطوة يناسب بشرتك واحتياجها. ابدئي من هنا:
            </p>

            <p id="skin-quiz-q1" className="mt-2 font-extrabold text-gray-900">
              {firstQuestion.title}
            </p>
            <ul aria-labelledby="skin-quiz-q1" className="flex flex-wrap justify-center gap-2 sm:gap-3">
              {firstQuestion.options.map((o) => (
                <li key={o.value}>
                  <Link
                    to={`/skin-quiz?${firstQuestion.id}=${o.value}`}
                    className="inline-flex items-center px-4 sm:px-5 py-2.5 rounded-full bg-white text-gray-900 text-sm font-bold shadow-sm border border-white hover:bg-pink-600 hover:text-white hover:border-pink-600 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600 transition-all duration-300"
                  >
                    {o.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
