import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Check, ShoppingBag, RotateCcw, ShieldAlert, FlaskConical, Sun, Moon } from 'lucide-react';
import Seo from '../components/Seo';
import WishlistButton from '../components/WishlistButton';
import { useCart, cartItemFromProduct } from '../context/cartContextValue';
import { getRoutineProducts } from '../services/skinQuiz';
import { isCancelled } from '../lib/api';
import { formatPrice } from '../lib/format';
import { SKIN_TYPES } from '../lib/catalog';
import {
  QUIZ_STORAGE_KEY,
  answersFromSearch,
  answersToSearch,
  buildRoutine,
  isComplete,
  optionLabel,
} from '../lib/skinQuiz';

function ProductRow({ product, compact = false }) {
  return (
    <div className={`relative flex items-center gap-3 rounded-xl bg-white border border-gray-100 ${compact ? 'p-2' : 'p-3'}`}>
      <img
        src={product.thumbnail}
        alt=""
        loading="lazy"
        decoding="async"
        className={`${compact ? 'w-14 h-14' : 'w-20 h-20'} rounded-lg object-cover bg-gray-50 shrink-0`}
      />
      <div className="min-w-0 flex-1">
        <Link
          to={`/product/${product.id}`}
          className={`font-bold text-gray-900 hover:text-accent-600 line-clamp-2 ${compact ? 'text-xs' : 'text-sm'}`}
        >
          {product.title}
        </Link>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-accent-600 font-bold text-sm">{formatPrice(product.price)}</span>
          {product.oldPrice && <span className="text-gray-400 text-xs line-through">{formatPrice(product.oldPrice)}</span>}
        </div>
      </div>
      {!compact && <WishlistButton item={cartItemFromProduct(product)} variant="square" className="!w-10 !h-10" />}
    </div>
  );
}

export default function SkinRoutinePage() {
  const location = useLocation();
  const answers = useMemo(() => answersFromSearch(location.search), [location.search]);
  const complete = isComplete(answers);
  const routine = useMemo(() => buildRoutine(answers), [answers]);
  const { addItem } = useCart();

  const [byStep, setByStep] = useState({});
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const addedTimer = useRef(0);

  useEffect(() => {
    if (!complete) return undefined;
    try {
      localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify({ search: answersToSearch(answers), savedAt: Date.now() }));
    } catch {
      /* the result still works from the URL */
    }
    const controller = new AbortController();
    getRoutineProducts(answers, { signal: controller.signal })
      .then(setByStep)
      .catch((err) => {
        if (!isCancelled(err)) setByStep({});
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [answers, complete]);

  useEffect(() => () => clearTimeout(addedTimer.current), []);

  if (!complete) return <Navigate to={`/skin-quiz?${answersToSearch(answers)}`} replace />;

  const mainProducts = routine.steps.map((s) => byStep[s.key]?.main).filter(Boolean);
  const total = mainProducts.reduce((sum, p) => sum + (Number(p.price) || 0), 0);

  const addRoutine = () => {
    mainProducts.forEach((p) => addItem(cartItemFromProduct(p)));
    setAdded(true);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 2000);
  };

  const skinLabel = SKIN_TYPES[routine.skinType] || optionLabel('skin_type', routine.skinType);

  return (
    <section className="section bg-gradient-to-b from-brand-light to-brand-500">
      {/* The URL holds personal answers: keep result pages out of search engines */}
      <Seo title="روتينك المناسب" description="الروتين المناسب لنوع بشرتك واحتياجها." path="/skin-quiz/result" noindex />

      <div className="container-page max-w-4xl">
        {/* Summary */}
        <div className="panel quiz-step">
          <p className="text-sm font-bold text-accent-600">نتيجة اختبار البشرة</p>
          <h1 className="mt-1 text-2xl md:text-3xl font-extrabold text-gray-900">روتينك المناسب في {routine.steps.length} خطوات</h1>

          <ul className="mt-4 flex flex-wrap gap-2 text-sm" aria-label="إجاباتك">
            <li className="px-3 py-1 rounded-full bg-white border border-gray-200 font-semibold text-gray-700">{skinLabel}</li>
            {routine.concerns.map((c) => (
              <li key={c} className="px-3 py-1 rounded-full bg-white border border-gray-200 font-semibold text-gray-700">
                {optionLabel('concerns', c)}
              </li>
            ))}
            <li className="px-3 py-1 rounded-full bg-white border border-gray-200 font-semibold text-gray-700">
              ميزانية {optionLabel('budget', answers.budget)}
            </li>
          </ul>

          {(routine.actives.length > 0 || routine.avoid.length > 0) && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {routine.actives.length > 0 && (
                <div className="flex gap-3 rounded-2xl bg-white/80 p-4">
                  <FlaskConical className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-gray-900 text-sm">مكونات تدوري عليها</p>
                    <p className="mt-1 text-sm text-gray-600">{routine.actives.join('، ')}</p>
                  </div>
                </div>
              )}
              {routine.avoid.length > 0 && (
                <div className="flex gap-3 rounded-2xl bg-white/80 p-4">
                  <ShieldAlert className="w-5 h-5 text-accent-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-gray-900 text-sm">استبعدنا عشانك</p>
                    <p className="mt-1 text-sm text-gray-600">{routine.avoid.join('، ')}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={addRoutine}
              disabled={loading || mainProducts.length === 0}
              className={`btn text-white shadow-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed ${
                added ? 'bg-green-600 hover:bg-green-700' : 'bg-accent-600 hover:bg-accent-700'
              }`}
            >
              {added ? <Check className="w-5 h-5" aria-hidden="true" /> : <ShoppingBag className="w-5 h-5" aria-hidden="true" />}
              <span aria-live="polite">
                {added
                  ? `تمت إضافة ${mainProducts.length} منتجات للسلة`
                  : mainProducts.length > 0
                    ? `أضيفي الروتين كله للسلة • ${formatPrice(total)}`
                    : 'أضيفي الروتين كله للسلة'}
              </span>
            </button>
            <Link to="/skin-quiz" className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-700 hover:text-accent-600">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              عيدي الاختبار
            </Link>
          </div>
        </div>

        {/* Steps */}
        <ol className="mt-6 space-y-4">
          {routine.steps.map((step, i) => {
            const picked = byStep[step.key];
            const isNight = step.key === 'serum';
            const isDay = step.key === 'sunscreen';
            return (
              <li key={step.key} className="panel quiz-step" style={{ animationDelay: `${0.08 * (i + 1)}s` }}>
                <div className="grid gap-5 md:grid-cols-[1fr_1.1fr] md:items-start">
                  <div className="flex gap-4">
                    <span className="w-10 h-10 shrink-0 rounded-full bg-accent-600 text-white font-extrabold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <div>
                      <h2 className="text-lg font-extrabold text-gray-900">{step.title}</h2>
                      <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                        {isDay ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : isNight ? <Moon className="w-3.5 h-3.5" aria-hidden="true" /> : null}
                        {step.when}
                      </p>
                      <p className="mt-3 text-sm text-gray-800">
                        <span className="font-bold">دوري على: </span>
                        {step.lookFor}
                      </p>
                      <p className="mt-1 text-sm text-gray-600">{step.how}</p>
                    </div>
                  </div>

                  <div>
                    {loading ? (
                      <div className="h-[104px] rounded-xl bg-white/70 animate-pulse" aria-hidden="true" />
                    ) : picked?.main ? (
                      <div className="space-y-2">
                        <ProductRow product={picked.main} />
                        {picked.alternatives.length > 0 && (
                          <>
                            <p className="pt-1 text-xs font-bold text-gray-500">بدائل</p>
                            <div className="grid gap-2 sm:grid-cols-2">
                              {picked.alternatives.map((p) => (
                                <ProductRow key={p.id} product={p} compact />
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-gray-300 bg-white/60 p-4 text-sm text-gray-600">
                        <p>لسه مفيش منتج في المتجر مطابق للخطوة دي ببشرتك.</p>
                        <Link
                          to={`/all-products?category=skincare&skin_type=${encodeURIComponent(routine.skinType)}`}
                          className="mt-2 inline-block font-bold text-accent-600 hover:underline"
                        >
                          شوفي منتجات العناية ببشرتك
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-6 text-xs text-gray-700 leading-relaxed">
          الترشيحات إرشادية ومبنية على إجاباتك، ومش بديل عن استشارة طبيب الجلدية. جربي أي منتج جديد على جزء صغير من البشرة الأول.
        </p>
      </div>
    </section>
  );
}
