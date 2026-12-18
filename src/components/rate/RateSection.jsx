import { useState } from 'react';
import ReviewCard from './ReviewCard';
import AddReviewForm from './AddReviewForm';
import SectionHeading from '../ui/SectionHeading';

function sanitizeReview(reviewItem) {
  if (!reviewItem || typeof reviewItem !== 'object') return null;

  const safeName = String(reviewItem.name || 'عميل').trim().slice(0, 80) || 'عميل';
  const safeRole = String(reviewItem.role || 'مشتري').trim().slice(0, 40) || 'مشتري';
  const safeComment = String(reviewItem.comment || '').trim().slice(0, 500);
  if (!safeComment) return null;

  const parsedRating = Number(reviewItem.rating);
  const safeRating = Number.isFinite(parsedRating)
    ? Math.max(1, Math.min(5, Math.round(parsedRating)))
    : 5;

  const safeId =
    reviewItem.id !== undefined && reviewItem.id !== null && String(reviewItem.id).trim() !== ''
      ? reviewItem.id
      : `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    id: safeId,
    name: safeName,
    role: safeRole,
    comment: safeComment,
    rating: safeRating,
  };
}

export default function TestimonialsSection() {
  const [reviews, setReviews] = useState([
    {
      id: 1,
      name: 'سارة أحمد',
      role: 'مشتري',
      comment: 'منتجات المكياج اصلية وثباتها عالي جداً التوصيل كان سريع والخدمة ممتازة',
      rating: 5,
    },
    {
      id: 2,
      name: 'محمد خالد',
      role: 'مشتري',
      comment: 'طلب عطر جوتشي وكان رائع وثابت، شكراً لمتجر مكه على المصداقية.',
      rating: 5,
    },
    {
      id: 3,
      name: 'منى محمود',
      role: 'مشتري',
      comment: 'الأسعار ممتازة وعروض العناية بالشعر فرقت معايا جداً أنصح به بشدة.',
      rating: 4,
    },
  ]);
  const [showAll, setShowAll] = useState(false);

  const handleAddReview = (reviewItem) => {
    const cleanReview = sanitizeReview(reviewItem);
    if (!cleanReview) return;
    setReviews((prev) => [cleanReview, ...prev]);
  };

  const [showForm, setShowForm] = useState(false);

  const visibleReviews = showAll ? reviews : reviews.slice(0, 3);

  return (
    <section className="section bg-gradient-to-b from-brand-light to-brand-500">
     <div className="container-page">
      <div className="panel">
        <SectionHeading
          title="آراء عملائنا المميزين"
          subtitle="نعتز بثقتكم ونسعى دائماً لتقديم أفضل تجربة تسوق مستحضرات تجميل وعطور."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {visibleReviews.map((review, index) => (
            <ReviewCard key={review.id ?? `review-${index}`} review={review} />
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {reviews.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="btn btn-outline cursor-pointer"
            >
              {showAll ? 'إخفاء التعليقات' : 'عرض جميع التعليقات'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            aria-expanded={showForm}
            className="btn btn-primary cursor-pointer"
          >
            {showForm ? 'إغلاق النموذج' : 'أضف تقييمك'}
          </button>
        </div>

        {showForm && (
          <div className="mt-8">
            <AddReviewForm onAddReview={handleAddReview} />
          </div>
        )}
      </div>
     </div>
    </section>
  );
}