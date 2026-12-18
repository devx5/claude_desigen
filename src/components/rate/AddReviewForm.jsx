import { useEffect, useRef, useState } from 'react';
import { Star, Send, Check } from 'lucide-react';
import { submitReview } from '../../services/reviews';

const SENT_MS = 2000;
const RATING_LABELS = ['', 'سيء', 'مقبول', 'كويس', 'جيد جداً', 'ممتاز'];

// Editorial fields: no boxes, a fine underline that turns pink on focus
const FIELD =
  'w-full bg-transparent border-0 border-b border-gray-300 px-0 py-3 text-gray-900 placeholder:text-gray-400 transition-colors focus:border-accent-600 focus:outline-none focus:ring-0 aria-[invalid=true]:border-red-500';
const LABEL = 'block text-xs font-bold tracking-[0.2em] text-gray-500';

export default function AddReviewForm({ onAddReview }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const sentTimer = useRef(null);

  useEffect(() => () => clearTimeout(sentTimer.current), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending' || status === 'sent') return;

    const next = {};
    if (rating < 1) next.rating = 'اختاري عدد النجوم';
    if (!name.trim()) next.name = 'اكتبي اسمك';
    if (comment.trim().length < 5) next.comment = 'اكتبي رأيك (5 حروف على الأقل)';
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus('sending');
    try {
      const added = await submitReview({ name, rating, comment });
      if (added) onAddReview?.(added);
      setStatus('sent');
      setName('');
      setComment('');
      setRating(0);
      clearTimeout(sentTimer.current);
      sentTimer.current = setTimeout(() => setStatus('idle'), SENT_MS);
    } catch {
      setStatus('error');
    }
  };

  const shown = hover || rating;
  const sent = status === 'sent';

  return (
    <div className="relative max-w-2xl mx-auto w-full overflow-hidden rounded-[2rem] bg-white/90 shadow-[0_30px_80px_-40px_rgba(30,60,50,0.45)] ring-1 ring-white/70 px-6 py-10 md:px-14 md:py-14">
      {/* Soft brand glows behind the content */}
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-accent-600/10 blur-3xl" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 w-72 h-72 rounded-full bg-brand-500/15 blur-3xl" />

      <div className="relative text-center">
        <p className="text-xs font-bold tracking-[0.3em] text-accent-600">رأيك يفرق معانا</p>
        <h3 className="mt-3 text-2xl md:text-3xl font-extrabold text-gray-900">شاركينا تجربتك</h3>
        <span aria-hidden="true" className="mx-auto mt-4 block h-px w-14 bg-accent-600/60" />
        <p className="mt-4 text-sm text-gray-500">تجربتك بتساعد غيرك يختار بثقة.</p>
      </div>

      <form className="relative mt-10 space-y-8" onSubmit={handleSubmit} noValidate>
        <fieldset className="flex flex-col items-center">
          <legend className={`${LABEL} mx-auto mb-4`}>تقييمك</legend>
          <div role="radiogroup" aria-label="عدد النجوم" className="flex gap-1.5" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} من 5`}
                onClick={() => setRating(value)}
                onMouseEnter={() => setHover(value)}
                className="p-0.5 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-accent-600 "
              >
                <Star
                
                  strokeWidth={1.25}
                  className={`w-9 h-9 transition-all duration-200 ${
                    value <= shown ? 'text-amber-400 fill-amber-400 scale-110' : 'text-gray-300 hover:text-amber-300'
                  }`}
                />
              </button>
            ))}
          </div>
          <span className="mt-2 h-5 text-sm font-semibold text-gray-700">{RATING_LABELS[shown]}</span>
          {errors.rating && <p className="mt-1 text-sm text-red-600">{errors.rating}</p>}
        </fieldset>

        <div>
          <label htmlFor="review-name" className={LABEL}>الاسم</label>
          <input
            id="review-name"
            type="text"
            maxLength={80}
            autoComplete="given-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسمك الأول"
            aria-invalid={Boolean(errors.name)}
            className={FIELD}
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="review-comment" className={LABEL}>رأيك</label>
          <textarea
            id="review-comment"
            rows={3}
            maxLength={1000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="إيه اللي عجبك؟ وإيه اللي نحسنه؟"
            aria-invalid={Boolean(errors.comment)}
            className={`${FIELD} resize-none`}
          />
          {errors.comment && <p className="mt-1 text-sm text-red-600">{errors.comment}</p>}
        </div>

        <button
          type="submit"
          disabled={status === 'sending'}
          className={`btn w-full justify-center rounded-full py-4 text-base text-white shadow-lg transition-colors duration-300 disabled:opacity-70 ${
            sent ? 'bg-green-600 hover:bg-green-600 shadow-green-600/30' : 'btn-primary shadow-accent-600/30'
          }`}
        >
          {sent ? <Check className="w-5 h-5" aria-hidden="true" /> : <Send className="w-4 h-4" aria-hidden="true" />}
          {sent ? 'تم إرسال تقييمك' : status === 'sending' ? 'جاري الإرسال...' : 'إرسال التقييم'}
        </button>

        <p className="sr-only" role="status">{sent ? 'تم إرسال تقييمك' : ''}</p>
        {status === 'error' && (
          <p className="text-sm text-red-600 text-center">حصلت مشكلة في الإرسال، جربي تاني.</p>
        )}
      </form>
    </div>
  );
}
