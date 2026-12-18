import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, RotateCcw } from 'lucide-react';
import Seo from '../components/Seo';
import {
  QUIZ_STORAGE_KEY,
  answersFromSearch,
  answersToSearch,
  isAnswered,
  isComplete,
  visibleQuestions,
} from '../lib/skinQuiz';

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(QUIZ_STORAGE_KEY) || 'null');
    return saved?.search ? saved.search : '';
  } catch {
    return '';
  }
}

export default function SkinQuizPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const headingRef = useRef(null);
  const advanceTimer = useRef(0);

  // Answers given before the page opened (e.g. skin type chosen on the home banner)
  const [answers, setAnswers] = useState(() => answersFromSearch(location.search));
  const [index, setIndex] = useState(() => {
    const preset = answersFromSearch(location.search);
    const qs = visibleQuestions(preset);
    const firstOpen = qs.findIndex((q) => !isAnswered(q, preset));
    return firstOpen === -1 ? 0 : firstOpen;
  });
  const [savedSearch] = useState(readSaved);

  const questions = useMemo(() => visibleQuestions(answers), [answers]);
  const question = questions[Math.min(index, questions.length - 1)];
  const value = answers[question.id];
  const progress = Math.round((index / questions.length) * 100);

  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  // Move focus to the new question so screen readers and keyboards follow along
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [index]);

  // The result page saves the answers when it opens (see SkinRoutinePage)
  const finish = (final) => navigate(`/skin-quiz/result?${answersToSearch(final)}`);

  const goNext = (next = answers) => {
    const qs = visibleQuestions(next);
    if (index + 1 >= qs.length) {
      if (isComplete(next)) finish(next);
      return;
    }
    setIndex(index + 1);
  };

  const choose = (option) => {
    clearTimeout(advanceTimer.current);
    if (question.type === 'single') {
      const next = { ...answers, [question.id]: option };
      if (question.id === 'skin_type' && option !== 'unsure') delete next.skin_test;
      setAnswers(next);
      // Short pause so the choice is seen before the next question
      advanceTimer.current = setTimeout(() => goNext(next), 280);
      return;
    }
    // Built from the latest state, so quick taps never drop a choice
    setAnswers((prev) => {
      const current = Array.isArray(prev[question.id]) ? prev[question.id] : [];
      let list;
      if (current.includes(option)) list = current.filter((v) => v !== option);
      else if (question.exclusive === option) list = [option];
      else list = [...current.filter((v) => v !== question.exclusive), option].slice(-(question.max || 10));
      return { ...prev, [question.id]: list };
    });
  };

  const isLast = index === questions.length - 1;
  const canContinue = isAnswered(question, answers);

  return (
    <section className="section min-h-[80vh] bg-gradient-to-b from-brand-light to-brand-500">
      <Seo
        title="اختبار البشرة"
        description="أجيبي عن أسئلة بسيطة واعرفي الروتين المناسب لنوع بشرتك واحتياجها، خطوة بخطوة."
        path="/skin-quiz"
      />

      <div className="container-page max-w-2xl">
        <div className="panel">
          <div className="flex items-center justify-between gap-4 mb-3 text-sm">
            <span className="font-bold text-gray-700">
              سؤال {index + 1} من {questions.length}
            </span>
            {savedSearch && index === 0 && (
              <Link to={`/skin-quiz/result?${savedSearch}`} className="text-accent-600 font-bold hover:underline">
                شوفي نتيجتك المحفوظة
              </Link>
            )}
          </div>

          <div
            className="h-1.5 rounded-full bg-white/70 overflow-hidden"
            role="progressbar"
            aria-label="تقدم الاختبار"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div className="h-full rounded-full bg-accent-600 transition-[width] duration-500 ease-out" style={{ width: `${Math.max(progress, 4)}%` }} />
          </div>

          <div key={question.id} className="quiz-step mt-8">
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl md:text-3xl font-extrabold text-gray-900 outline-none">
              {question.title}
            </h1>
            {question.hint && <p className="mt-2 text-gray-600">{question.hint}</p>}

            <div
              role={question.type === 'single' ? 'radiogroup' : 'group'}
              aria-label={question.title}
              className="mt-6 grid gap-3 sm:grid-cols-2"
            >
              {question.options.map((o) => {
                const selected = question.type === 'single' ? value === o.value : Array.isArray(value) && value.includes(o.value);
                return (
                  <button
                    key={o.value}
                    type="button"
                    role={question.type === 'single' ? 'radio' : 'checkbox'}
                    aria-checked={selected}
                    onClick={() => choose(o.value)}
                    className={`relative text-start rounded-2xl border-2 px-4 py-3.5 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600 ${
                      selected
                        ? 'border-accent-600 bg-accent-50 shadow-sm'
                        : 'border-white bg-white/90 hover:border-accent-200 hover:shadow-sm'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-bold text-gray-900">{o.label}</span>
                      <span
                        aria-hidden="true"
                        className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center transition-colors ${
                          selected ? 'bg-accent-600 text-white' : 'border border-gray-300'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </span>
                    {o.note && <span className="block mt-1 text-sm text-gray-500">{o.note}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index === 0}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-700 hover:text-accent-600 disabled:opacity-0 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              السابق
            </button>

            {/* Single-choice questions move on by themselves; multi-choice ones need a confirm */}
            {(question.type === 'multi' || (isLast && canContinue)) && (
              <button
                type="button"
                onClick={() => goNext()}
                disabled={!canContinue}
                className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLast ? 'اعرفي روتينك' : 'التالي'}
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {index > 0 && (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setIndex(0);
              }}
              className="mt-6 inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-accent-600 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              ابدئي من الأول
            </button>
          )}

          <p className="mt-8 text-xs text-gray-500 leading-relaxed">
            الاختبار إرشادي ومبني على نوع بشرتك واحتياجها، ومش بديل عن استشارة طبيب الجلدية لو عندك مشكلة مستمرة.
          </p>
        </div>
      </div>
    </section>
  );
}
