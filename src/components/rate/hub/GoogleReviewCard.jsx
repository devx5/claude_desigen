import { useState } from 'react';
import { ExternalLink, MapPin, Star } from 'lucide-react';
import { sanitizeExternalUrl } from './ReviewHelpers';

export default function GoogleReviewCard({ googleReviewUrl, onReviewClick }) {
  const [previewRating, setPreviewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);

  const rawStars = hoverRating || previewRating;
  const displayedStars = Math.min(5, Math.max(1, Number(rawStars) || 5));
  const safeReviewUrl = sanitizeExternalUrl(googleReviewUrl, 'https://www.google.com/maps');

  return (
    <>
      <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-accent-50/80 border border-accent-200/70">
        <span className="text-xs font-bold text-gray-700">اختر تقييمك المبدئي:</span>
        <div className="flex items-center gap-1" dir="ltr">
          {[1, 2, 3, 4, 5].map((starValue) => (
            <button
              key={starValue}
              type="button"
              aria-label={`اختيار ${starValue} نجوم`}
              onMouseEnter={() => setHoverRating(starValue)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setPreviewRating(starValue)}
              className="p-1 rounded-lg transition hover:scale-110 focus:outline-none"
            >
              <Star
                className={`w-4 h-4 ${
                  starValue <= displayedStars
                    ? 'fill-amber-500 text-amber-500'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="py-5">
        <a
          href={safeReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onReviewClick}
          className="group w-full flex items-center justify-between gap-3 sm:p-5 rounded-2xl bg-gradient-to-l from-accent-600 via-accent-500 to-accent-500 hover:from-accent-700 hover:to-accent-600 text-white shadow-lg shadow-amber-600/25 transition-all duration-200 active:scale-[0.99]"
        >
          <div className="flex items-center gap-3.5 text-right">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 group-hover:scale-105 transition">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-base sm:text-lg font-extrabold">قيّمنا على Google</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/70 text-amber-700 text-xs font-extrabold">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  {displayedStars}.0
                </span>
              </div>
              <p className="text-xs sm:text-sm text-amber-50 mt-0.5">
                تقييمك على ملفنا في جوجل يعزز ثقة العملاء الجدد في متجرنا الأونلاين
              </p>
            </div>
          </div>

          <ExternalLink className="w-5 h-5 text-white/90 shrink-0 group-hover:-translate-x-0.5 transition" />
        </a>
      </div>
    </>
  );
}