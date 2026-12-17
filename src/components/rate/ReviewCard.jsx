import { Star, Quote } from 'lucide-react';

function ReviewCardSkeleton() {
  return (
    <div
      dir="rtl"
      className="bg-white/80 rounded-2xl shadow-md p-6 border border-gray-100 animate-pulse space-y-4"
    >
      <div className="h-4 w-28 bg-gray-200 rounded" />
      <div className="space-y-2">
        <div className="h-4 w-full bg-gray-200 rounded" />
        <div className="h-4 w-4/5 bg-gray-200 rounded" />
      </div>
      <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
        <div className="w-10 h-10 rounded-full bg-gray-200" />
        <div className="space-y-1">
          <div className="h-3.5 w-20 bg-gray-200 rounded" />
          <div className="h-3 w-12 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );
}

export default function ReviewCard({ review, isLoading }) {
  if (isLoading) {
    return <ReviewCardSkeleton />;
  }

  if (!review || typeof review !== 'object') {
    return null;
  }

  const safeName = String(review.name || 'عميل').trim() || 'عميل';
  const safeRole = String(review.role || 'مشتري').trim() || 'مشتري';
  const safeComment = String(review.comment || '');
  const parsedRating = Number(review.rating);
  const safeRating = Number.isFinite(parsedRating)
    ? Math.max(0, Math.min(5, parsedRating))
    : 0;
  const initial = safeName.charAt(0) || 'ع';

  return (
    <div
      dir="rtl"
      className="group relative overflow-hidden bg-white/80 rounded-2xl shadow-md p-6 border border-gray-100 flex flex-col justify-between text-right transition-all duration-300 hover:-translate-y-2 hover:shadow-xl active:-translate-y-2 active:shadow-xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 text-brand-500 opacity-15 group-hover:opacity-30 transition-opacity duration-300"
      >
        <Quote size={40} />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star
              key={`star-${i}`}
              size={18}
              className={
                i < safeRating
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-gray-300'
              }
            />
          ))}
        </div>

        <p className="text-gray-700 text-base leading-relaxed py-3">
          "{safeComment}"
        </p>
      </div>

      <div className="relative z-10 flex items-center gap-3 pt-4 border-t border-gray-100">
        <div className="w-10 h-10 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold text-lg shrink-0">
          {initial}
        </div>
        <div>
          <h4 className="text-sm font-bold text-gray-900">{safeName}</h4>
          <span className="text-xs text-brand-500 font-medium">
            {safeRole}
          </span>
        </div>
      </div>
    </div>
  );
}