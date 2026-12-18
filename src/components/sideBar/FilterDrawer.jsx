import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import FilterPanel from './FilterPanel';

// Mobile / tablet filter: slides in from the side, results update live behind it
export default function FilterDrawer({ isOpen, onClose, resultCount, ...panelProps }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // the page behind does not scroll
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] lg:hidden" role="dialog" aria-modal="true" aria-labelledby="filter-drawer-title">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in" onClick={onClose} aria-hidden="true" />

      <div className="absolute inset-y-0 right-0 w-[88%] max-w-sm bg-white shadow-2xl flex flex-col animate-drawer-in" dir="rtl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 id="filter-drawer-title" className="font-extrabold text-slate-900 text-base">
            تصفية النتائج
          </h2>
          <div className="flex items-center gap-3">
            {panelProps.activeCount > 0 && (
              <button type="button" onClick={panelProps.reset} className="text-xs font-bold text-pink-600">
                مسح الكل ({panelProps.activeCount})
              </button>
            )}
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5">
          <FilterPanel {...panelProps} showHeader={false} />
        </div>

        <div className="p-4 border-t border-slate-100 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-3.5 rounded-xl transition shadow-md"
          >
            عرض {resultCount} منتج
          </button>
        </div>
      </div>
    </div>
  );
}
