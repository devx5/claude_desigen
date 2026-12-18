import { SlidersHorizontal, X, ArrowUpDown } from 'lucide-react';
import { SORT_OPTIONS } from '../../lib/productFilters';

// Above the products: result count, sort, active filter chips, and the filter button on mobile
export default function ProductsToolbar({ resultCount, totalCount, filters, update, reset, chips, onOpenDrawer }) {
  return (
    <div className="mb-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/80 backdrop-blur rounded-2xl border border-white/60 shadow-sm px-4 py-3">
        <p className="text-sm text-slate-600" aria-live="polite">
          <span className="font-black text-slate-900 tabular-nums">{resultCount}</span>
          {resultCount !== totalCount && <span className="text-slate-400"> من {totalCount}</span>} منتج
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="lg:hidden relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold transition shadow-sm active:scale-95"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            تصفية
            {chips.length > 0 && (
              <span className="min-w-5 h-5 px-1 rounded-full bg-white text-pink-600 text-[10px] font-black flex items-center justify-center">
                {chips.length}
              </span>
            )}
          </button>

          <label className="relative flex items-center">
            <span className="sr-only">ترتيب حسب</span>
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 pointer-events-none" aria-hidden="true" />
            <select
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value })}
              className="appearance-none pr-8 pl-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 cursor-pointer"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {chips.length > 0 && (
        <ul className="flex flex-wrap items-center gap-2" aria-label="الفلاتر المختارة">
          {chips.map((chip) => (
            <li key={chip.id}>
              <button
                type="button"
                onClick={() => update(chip.remove)}
                aria-label={`إزالة فلتر ${chip.label}`}
                className="group flex items-center gap-1.5 pr-3 pl-2 py-1.5 rounded-full bg-white border border-pink-200 text-pink-700 text-xs font-bold hover:bg-pink-50 hover:border-pink-300 transition shadow-sm"
              >
                {chip.label}
                <X className="w-3.5 h-3.5 text-pink-400 group-hover:text-pink-700" aria-hidden="true" />
              </button>
            </li>
          ))}
          {chips.length > 1 && (
            <li>
              <button type="button" onClick={reset} className="text-xs font-bold text-slate-600 hover:text-pink-600 underline underline-offset-2 px-1">
                مسح الكل
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
