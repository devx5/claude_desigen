import { useState } from 'react';
import { Star, MessageSquareText } from 'lucide-react';

const FIRST_SHOWN = 3;

function Stars({ value, size = 'w-4 h-4' }) {
  return (
    <span className="flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${size} ${n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
      ))}
    </span>
  );
}

const dateText = (d) => {
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? '' : t.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
};

/**
 * Customer reviews: average, stars breakdown, then the latest comments.
 * Everything comes from the server (only approved reviews, no emails); the browser only shows it.
 */
export default function ProductReviews({ product }) {
  const [showAll, setShowAll] = useState(false);
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];
  const count = Math.max(Number(product.reviewsCount) || 0, reviews.length);
  const average = Math.max(0, Math.min(5, Number(product.rating) || 0));

  // Stars breakdown: the server's numbers when it sends them, else counted from the reviews we have
  const fromServer = product.ratingBreakdown;
  const breakdown = [5, 4, 3, 2, 1].map((star) => ({
    star,
    n: fromServer ? Number(fromServer[star] ?? fromServer[String(star)]) || 0 : reviews.filter((r) => r.rating === star).length,
  }));
  const total = breakdown.reduce((s, b) => s + b.n, 0) || 1;
  const shown = showAll ? reviews : reviews.slice(0, FIRST_SHOWN);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-white/90 rounded-2xl border border-gray-200 shadow-sm p-6 sm:p-8 scroll-mt-28">
      <h2 id="reviews-title" className="text-lg sm:text-xl font-black text-gray-900 mb-5">آراء العملاء</h2>

      {count === 0 ? (
        <div className="text-center py-6">
          <MessageSquareText className="w-10 h-10 text-gray-300 mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm text-gray-600">لسه مفيش تعليقات على المنتج ده.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-[240px_1fr] gap-8">
          <div>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black text-gray-900">{average.toFixed(1)}</span>
              <span className="text-sm text-gray-500 pb-1">من 5</span>
            </div>
            <Stars value={average} size="w-5 h-5" />
            <p className="text-xs text-gray-500 mt-1">{count} تقييم</p>
            <ul className="mt-4 space-y-1.5" aria-label="توزيع التقييمات">
              {breakdown.map(({ star, n }) => (
                <li key={star} className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="w-3 tabular-nums">{star}</span>
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  <span className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                    <span className="block h-full rounded-full bg-amber-400" style={{ width: `${(n / total) * 100}%` }} />
                  </span>
                  <span className="w-6 text-left tabular-nums">{n}</span>
                  <span className="sr-only">تقييم بـ {star} نجوم</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <ul className="divide-y divide-gray-100">
              {shown.map((r) => (
                <li key={r.id} className="py-4 first:pt-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-1.5">
                    <span className="w-8 h-8 rounded-full bg-pink-50 text-pink-700 text-sm font-black flex items-center justify-center" aria-hidden="true">
                      {r.name.charAt(0)}
                    </span>
                    <span className="text-sm font-bold text-gray-900">{r.name}</span>
                    <Stars value={r.rating} size="w-3.5 h-3.5" />
                    <span className="sr-only">{r.rating} من 5</span>
                    {dateText(r.date) && <span className="text-xs text-gray-400">{dateText(r.date)}</span>}
                  </div>
                  {r.comment && <p className="text-sm text-gray-700 leading-relaxed" dir="auto">{r.comment}</p>}
                </li>
              ))}
            </ul>
            {reviews.length > FIRST_SHOWN && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                className="mt-3 min-h-10 px-5 rounded-xl border border-pink-200 text-pink-700 bg-white hover:bg-pink-50 text-sm font-bold transition cursor-pointer"
              >
                {showAll ? 'عرض أقل' : `عرض كل التعليقات (${reviews.length})`}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
