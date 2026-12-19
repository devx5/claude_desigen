import { useEffect, useState } from 'react';
import { PenLine } from 'lucide-react';
import ReviewCard, { Stars } from './ReviewCard';
import ReviewCardSkeleton from './ReviewCardSkeleton';
import SectionHeading from '../ui/SectionHeading';
import { getStoreReviews } from '../../services/reviews';
import { isCancelled } from '../../lib/api';
import { useInView } from '../../hooks/useInView';
import AddReviewForm from './AddReviewForm';

// Real reviews only (services/reviews.js).

export default function RateSection() {
  const [data, setData] = useState({ summary: null, reviews: [] });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [sectionRef, inView] = useInView();

  // Ask the server only when the visitor scrolls near this section
  useEffect(() => {
    if (!inView) return undefined;
    const controller = new AbortController();
    getStoreReviews({ signal: controller.signal })
      .then(setData)
      .catch((err) => {
        if (!isCancelled(err)) setData({ summary: null, reviews: [] });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [inView]);

  const handleAddReview = (review) => {
    setData((prev) => {
      const list = [review, ...prev.reviews];
      const average = list.reduce((s, r) => s + r.rating, 0) / list.length;
      return { summary: { average: Math.round(average * 10) / 10, count: list.length }, reviews: list };
    });
    setShowForm(true);
  };

  const { summary, reviews } = data;
  const hasReviews = reviews.length > 0;

  return (
    <section ref={sectionRef} aria-label="آراء عملائنا" className="section bg-gradient-to-b from-brand-light to-brand-500">
      <div className="container-page">
        <div className="panel">
          <SectionHeading title="آراء عملائنا" subtitle="تجارب حقيقية من عملاء اشتروا مننا." />

          {/* Overall rating, only when there are real reviews behind it */}
          {summary && (
            <div className="-mt-2 mb-8 flex flex-wrap items-center justify-center gap-3 text-center">
              <span className="text-3xl font-extrabold text-gray-900">{summary.average}</span>
              <Stars value={summary.average} size="w-5 h-5" />
              <span className="text-sm text-gray-600">من {summary.count} تقييم</span>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <ReviewCardSkeleton key={i} />
              ))}
            </div>
          ) : hasReviews ? (
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {reviews.slice(0, 6).map((review) => (
                <li key={review.id} className="flex">
                  <ReviewCard review={review} />
                </li>
              ))}
            </ul>
          ) : null}

          {/* With reviews: a button opens the form. With none yet: the form invites the first one. */}
          {!loading && hasReviews && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                aria-expanded={showForm}
                aria-controls="review-form"
                className="btn btn-primary cursor-pointer"
              >
                <PenLine className="w-4 h-4" aria-hidden="true" />
                {showForm ? 'إغلاق' : 'اكتبي تقييمك'}
              </button>
            </div>
          )}
          {!loading && (showForm || !hasReviews) && (
            <div id="review-form" className={hasReviews ? 'mt-8' : ''}>
              <AddReviewForm onAddReview={handleAddReview} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
