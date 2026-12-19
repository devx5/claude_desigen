import { useEffect, useRef } from 'react';

/**
 * Bottom of the products grid (paged catalog only).
 * Asks for the next page when the visitor scrolls ~800px from the end, and keeps a
 * "عرض المزيد" button as a fallback (keyboard users, browsers without IntersectionObserver).
 */
export default function LoadMore({ onLoadMore, loading, error }) {
  const ref = useRef(null);
  const loadRef = useRef(onLoadMore);
  useEffect(() => {
    loadRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadRef.current(), {
      rootMargin: '800px 0px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="flex flex-col items-center gap-2 pt-8">
      {error && <p className="text-xs text-red-600">تعذر تحميل منتجات أكثر.</p>}
      <button
        type="button"
        onClick={onLoadMore}
        disabled={loading}
        className="btn btn-outline rounded-full px-7 py-3 disabled:opacity-60"
      >
        {loading ? 'جاري التحميل…' : error ? 'حاولي مرة أخرى' : 'عرض المزيد'}
      </button>
    </div>
  );
}
