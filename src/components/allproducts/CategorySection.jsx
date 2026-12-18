import { useId, useState } from 'react';
import { Sparkles, ChevronDown } from 'lucide-react';

/**
 * Mobile (< md): a closed menu by default so the products show right away; tap to open.
 * Tablet and desktop: always open, same as before.
 */
export default function CategorySection({ categories, activeSlug = '', onSelect }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div>
      {/* سيكشن الأقسام العلوي */}
      <div className="mb-6 md:mb-12 bg-white/80 shadow-md rounded-2xl p-4 md:p-6 md:pb-8">
        {/* Mobile: a button that opens/closes the list */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className="md:hidden w-full flex items-center justify-between gap-2 text-base font-bold text-gray-800"
        >
          <span className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-pink-600" aria-hidden="true" />
            أقسام المنتجات
            <span className="text-[11px] font-semibold text-gray-400">({categories.length})</span>
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold text-pink-600">
            {open ? 'إخفاء' : 'عرض الأقسام'}
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </span>
        </button>

        {/* Tablet/desktop title (unchanged) */}
        <h2 className="hidden md:flex text-xl font-bold text-gray-800 mb-4 items-center gap-2">
          <Sparkles className="w-6 h-6 text-pink-600 animate-spin" style={{ animationDuration: '4s' }} aria-hidden="true" />
          أقسام المنتجات
        </h2>

        {/* Smooth open/close: animating grid rows from 0fr to 1fr */}
        <div
          id={panelId}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out md:grid-rows-[1fr] md:opacity-100 ${
            open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 invisible md:visible'
          }`}
        >
          <div className="overflow-hidden">
            <div
              className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-9 gap-2.5 md:gap-4 p-1.5 pt-4 md:pt-1.5"
            >
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => onSelect?.(cat.slug)}
                  aria-pressed={activeSlug === cat.slug}
                  className={`relative group flex flex-col items-center justify-end p-2 md:p-4 h-24 md:h-40 bg-gray-50 rounded-xl transition-all duration-300 cursor-pointer border hover:border-pink-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${activeSlug === cat.slug ? 'border-pink-500 ring-2 ring-pink-500 ring-offset-1' : 'border-transparent'} active:border-pink-300 shadow-sm hover:-translate-y-1 active:translate-y-0 overflow-hidden`}
                >
                  {/* الصورة كخلفية تملأ الكارت بالكامل مع زووم عند الهوفر */}
                  <img
                    loading="lazy"
                    decoding="async"
                    src={cat.icon}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />

                  {/* طبقة تظليل خفيفة فوق الصورة لضمان وضوح النص */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent transition-opacity duration-300 group-hover:from-black/80"></div>

                  {/* اسم القسم */}
                  <span className="relative z-10 text-[11px] sm:text-sm font-bold text-white text-center leading-tight group-hover:text-pink-200 transition-colors">
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
