import { useState } from 'react';
import { Star, MessageSquare, Send } from 'lucide-react';

export default function AddReviewForm({ onAddReview }) {
  const [newRating, setNewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [userName, setUserName] = useState('');
  const [newComment, setNewComment] = useState('');

  const handleSubmitReview = (e) => {
    e.preventDefault();
    const cleanName = userName.trim().slice(0, 80);
    const cleanComment = newComment.trim().slice(0, 1000);
    const safeRating = Math.min(5, Math.max(0, Number(newRating) || 0));

    if (!cleanName || !cleanComment || safeRating < 1) {
      alert('الرجاء إدخال الاسم، كتابة التعليق، وتحديد عدد النجوم!');
      return;
    }

    const reviewItem = {
      id: Date.now(),
      name: cleanName,
      role: 'عميل جديد',
      comment: cleanComment,
      rating: safeRating,
    };

    if (typeof onAddReview === 'function') {
      onAddReview(reviewItem);
    }

    setUserName('');
    setNewComment('');
    setNewRating(0);
  };

  return (
    <div className="max-w-3xl mx-auto w-full bg-white/80 border-green-200 rounded-2xl shadow-lg p-10 border">
      <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center justify-start gap-2">
        <MessageSquare className="text-emerald-600 flex justify-end" size={24} />
        أضف تقييمك ورأيك بكل شفافية
      </h3>

      <form className="space-y-5" onSubmit={handleSubmitReview}>
        {/* تفاعل النجوم */}
        <div>
          <label className="text-sm font-medium text-gray-700 py-3 flex justify-start">تقييمك للمنتجات:</label>
          <div dir="rtl" className="flex justify-start space-x-1 space-x-reverse cursor-pointer">
            {[...Array(5)].map((_, index) => {
              const starValue = index + 1;
              return (
                <Star
                  key={index}
                  size={28}
                  className={`transition-colors duration-150 ${
                    starValue <= (hoverRating || newRating)
                      ? 'text-amber-400 fill-amber-400 scale-110'
                      : 'text-gray-300'
                  }`}
                  onClick={() => setNewRating(starValue)}
                  onMouseEnter={() => setHoverRating(starValue)}
                  onMouseLeave={() => setHoverRating(0)}
                />
              );
            })}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 py-2 flex justify-start">الاسم:</label>
          <input
            type="text"
            maxLength={80}
            value={userName}
            dir="rtl"
            onChange={(e) => setUserName(e.target.value)}
            placeholder="اكتب اسمك هنا..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block py-3 text-sm font-medium text-gray-700 mb-1 flex justify-start">رأيك أو تعليقك:</label>
          <textarea
            rows="3"
            maxLength={1000}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            dir="rtl"
            placeholder="شاركنا تجربتك مع المنتجات..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          ></textarea>
        </div>

        <button
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 shadow-md cursor-pointer"
        >
          <Send size={18} />
          إرسال التقييم
        </button>
      </form>
    </div>
  );
}