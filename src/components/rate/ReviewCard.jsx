import { Link } from 'react-router-dom';
import { Star, Quote, BadgeCheck } from 'lucide-react';
import { REVIEW_SOURCES } from '../../services/reviews';

const dateFormatter = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { year: 'numeric', month: 'long' });

function formatDate(value) {
  const d = value ? new Date(value) : null;
  return d && !Number.isNaN(d.getTime()) ? dateFormatter.format(d) : '';
}

export function Stars({ value, size = 'w-4 h-4' }) {
  return (
    <span className="flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)));
        return (
          <span key={i} className={`relative ${size}`}>
            <Star className={`absolute inset-0 ${size} text-gray-200 fill-gray-200`} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${size} text-amber-400 fill-amber-400`} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** One review. `review` comes from services/reviews.js (normalizeReview). */
export default function ReviewCard({ review }) {
  const date = formatDate(review.date);
  return (
    <article className="relative w-full bg-white/90 rounded-2xl shadow-sm p-6 border border-gray-100 flex flex-col text-start">
      <Quote aria-hidden="true" className="absolute top-5 left-5 w-9 h-9 text-brand-500 opacity-15" />

      <div className="flex items-center gap-2" aria-label={`التقييم ${review.rating} من 5`}>
        <Stars value={review.rating} />
      </div>

      <p className="mt-4 mb-5 text-gray-700 leading-relaxed line-clamp-5">{review.comment}</p>

      {review.product?.id != null && review.product.title && (
        <p className="mt-3 text-xs text-gray-500">
          عن منتج{' '}
          <Link to={`/product/${review.product.id}`} className="font-bold text-accent-600 hover:underline">
            {review.product.title}
          </Link>
        </p>
      )}

      <footer className="mt-auto pt-5 flex items-center gap-3 border-t border-gray-100">
        <span
          aria-hidden="true"
          className="w-10 h-10 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold shrink-0"
        >
          {review.name.charAt(0)}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-900">{review.name}</p>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
            {review.verified ? (
              <span className="inline-flex items-center gap-1 font-semibold text-green-700">
                <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                مشتري موثق
              </span>
            ) : (
              review.source && <span>{REVIEW_SOURCES[review.source]}</span>
            )}
            {date && <time dateTime={review.date}>{date}</time>}
          </p>
        </div>
      </footer>
    </article>
  );
}
