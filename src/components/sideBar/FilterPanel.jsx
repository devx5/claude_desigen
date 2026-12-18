import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Search, SlidersHorizontal, Star, X, Check } from 'lucide-react';
import { priceRanges } from '../../lib/productFilters';

/* ---------- small building blocks ---------- */

function Section({ title, badge, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className="border-b border-slate-100 last:border-b-0">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="w-full flex items-center justify-between gap-2 py-4 text-[13px] font-extrabold text-slate-800 hover:text-pink-600 transition-colors"
        >
          <span className="flex items-center gap-2">
            {title}
            {badge > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-pink-600 text-white text-[10px] font-bold flex items-center justify-center">
                {badge}
              </span>
            )}
          </span>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </h3>
      <div id={id} className={`grid transition-[grid-template-rows] duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className={`overflow-hidden ${open ? '' : 'invisible'}`}>
          <div className="pb-4">{children}</div>
        </div>
      </div>
    </section>
  );
}

const Count = ({ n }) => <span className="text-[11px] font-semibold text-slate-400 tabular-nums">({n})</span>;

function CheckRow({ checked, disabled, onChange, label, count, type = 'checkbox', name }) {
  return (
    <label
      className={`group flex items-center gap-2.5 py-1.5 px-1 -mx-1 rounded-lg text-[13px] transition-colors ${
        disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-50'
      } ${checked ? 'text-slate-900 font-bold' : 'text-slate-600 font-medium'}`}
    >
      <input type={type} name={name} checked={checked} disabled={disabled} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`w-[18px] h-[18px] flex-shrink-0 flex items-center justify-center border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-pink-300 ${
          type === 'radio' ? 'rounded-full' : 'rounded-[5px]'
        } ${checked ? 'bg-pink-600 border-pink-600' : 'bg-white border-slate-300 group-hover:border-pink-400'}`}
      >
        {checked && (type === 'radio' ? <span className="w-1.5 h-1.5 rounded-full bg-white" /> : <Check className="w-3 h-3 text-white" strokeWidth={3.5} />)}
      </span>
      <span className="flex-1 min-w-0 truncate">{label}</span>
      {count != null && <Count n={count} />}
    </label>
  );
}

function Switch({ checked, onChange, label, count }) {
  return (
    <label className="flex items-center justify-between gap-3 py-2 cursor-pointer text-[13px] font-semibold text-slate-700">
      <span className="flex items-center gap-1.5">
        {label} {count != null && <Count n={count} />}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={`relative w-10 h-[22px] rounded-full transition-colors flex-shrink-0 peer-focus-visible:ring-2 peer-focus-visible:ring-pink-300 ${
          checked ? 'bg-pink-600' : 'bg-slate-200'
        }`}
      >
        <span className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow transition-all ${checked ? 'right-[21px]' : 'right-[3px]'}`} />
      </span>
    </label>
  );
}

/* ---------- search (typed text goes to the URL after a short pause) ---------- */

function SearchField({ value, onCommit }) {
  const [text, setText] = useState(value);
  const [synced, setSynced] = useState(value);
  const timer = useRef(null);

  // the URL changed from outside (chip removed, reset): follow it
  if (value !== synced) {
    setSynced(value);
    setText(value);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (v) => {
    setText(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onCommit(v.slice(0, 100)), 350);
  };

  return (
    <div className="relative">
      <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none" aria-hidden="true" />
      <input
        type="search"
        value={text}
        onChange={(e) => change(e.target.value)}
        placeholder="ابحث في المنتجات…"
        aria-label="ابحث في المنتجات"
        maxLength={100}
        className="w-full pr-9 pl-8 py-2.5 text-[13px] rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          onClick={() => { clearTimeout(timer.current); setText(''); onCommit(''); }}
          aria-label="مسح البحث"
          className="absolute top-1/2 -translate-y-1/2 left-2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

/* ---------- price: from / to + quick ranges ---------- */

function PriceFilter({ min, max, bounds, onApply }) {
  const [from, setFrom] = useState(min ?? '');
  const [to, setTo] = useState(max ?? '');
  const [synced, setSynced] = useState(`${min}|${max}`);
  if (`${min}|${max}` !== synced) {
    setSynced(`${min}|${max}`);
    setFrom(min ?? '');
    setTo(max ?? '');
  }

  const apply = (e) => {
    e?.preventDefault();
    const f = from === '' ? null : Math.max(0, Math.round(Number(from)));
    let t = to === '' ? null : Math.max(0, Math.round(Number(to)));
    if (f != null && t != null && t < f) t = f;
    onApply(Number.isFinite(f) ? f : null, Number.isFinite(t) ? t : null);
  };

  const ranges = priceRanges(bounds);
  const inputCls =
    'w-full min-w-0 py-2 pr-2.5 pl-9 text-[13px] rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 tabular-nums';

  return (
    <div className="space-y-3">
      <form onSubmit={apply} className="flex items-end gap-2">
        <label className="flex-1 min-w-0">
          <span className="block text-[11px] font-bold text-slate-500 mb-1">من</span>
          <span className="relative block">
            <input type="number" inputMode="numeric" min="0" value={from} onChange={(e) => setFrom(e.target.value)} placeholder={String(bounds.min || 0)} className={inputCls} />
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">ج.م</span>
          </span>
        </label>
        <span className="pb-2.5 text-slate-300">—</span>
        <label className="flex-1 min-w-0">
          <span className="block text-[11px] font-bold text-slate-500 mb-1">إلى</span>
          <span className="relative block">
            <input type="number" inputMode="numeric" min="0" value={to} onChange={(e) => setTo(e.target.value)} placeholder={String(bounds.max || '')} className={inputCls} />
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">ج.م</span>
          </span>
        </label>
        <button type="submit" aria-label="تطبيق السعر" className="h-[38px] px-3 rounded-lg bg-slate-900 hover:bg-pink-600 text-white text-xs font-bold transition-colors">
          تطبيق
        </button>
      </form>

      {ranges.length > 0 && (
        <div className="space-y-0.5">
          {ranges.map((r) => {
            const active = (min ?? null) === r.min && (max ?? null) === r.max;
            return (
              <CheckRow
                key={r.label}
                type="radio"
                name="price-range"
                checked={active}
                onChange={() => onApply(r.min, r.max)}
                label={r.label}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- brands: long lists get a search + "show more" ---------- */

function BrandFilter({ brands, selected, onToggle }) {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const LIMIT = 6;
  const shown = brands.filter((b) => b.label.toLowerCase().includes(query.trim().toLowerCase()));
  const visible = expanded || query ? shown : shown.slice(0, LIMIT);

  return (
    <div className="space-y-2">
      {brands.length > LIMIT && (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن ماركة…"
          aria-label="ابحث عن ماركة"
          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-pink-500"
        />
      )}
      <div className="space-y-0.5">
        {visible.map((b) => (
          <CheckRow
            key={b.value}
            checked={selected.includes(b.value)}
            disabled={b.count === 0 && !selected.includes(b.value)}
            onChange={() => onToggle(b.value)}
            label={b.label}
            count={b.count}
          />
        ))}
        {visible.length === 0 && <p className="text-xs text-slate-400 py-2">مفيش ماركة بالاسم ده</p>}
      </div>
      {!query && shown.length > LIMIT && (
        <button type="button" onClick={() => setExpanded((e) => !e)} className="text-xs font-bold text-pink-600 hover:text-pink-700">
          {expanded ? 'عرض أقل' : `عرض الكل (${shown.length})`}
        </button>
      )}
    </div>
  );
}

const Stars = ({ n }) => (
  <span className="flex items-center gap-0.5" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} className={`w-3.5 h-3.5 ${i <= n ? 'fill-amber-400 text-amber-400' : 'text-slate-200 fill-slate-200'}`} />
    ))}
  </span>
);

/* ---------- the panel ---------- */

export default function FilterPanel({ filters, facets, update, reset, activeCount, showHeader = true }) {
  const toggleIn = (key, value) =>
    update((f) => ({ [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value] }));

  const priceActive = filters.minPrice != null || filters.maxPrice != null;

  return (
    <div className="text-right">
      {showHeader && (
        <div className="flex items-center justify-between pb-4 mb-1 border-b border-slate-100">
          <h2 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
            <SlidersHorizontal className="w-[18px] h-[18px] text-pink-600" aria-hidden="true" />
            تصفية النتائج
          </h2>
          {activeCount > 0 && (
            <button type="button" onClick={reset} className="text-xs font-bold text-pink-600 hover:text-pink-700 hover:underline">
              مسح الكل ({activeCount})
            </button>
          )}
        </div>
      )}

      <div className="py-4 border-b border-slate-100">
        <SearchField value={filters.q} onCommit={(q) => update({ q }, { replace: true })} />
      </div>

      {/* Category (categories.slug) */}
      <Section title="القسم" badge={filters.category ? 1 : 0}>
        <ul className="space-y-0.5">
          <li>
            <CheckRow type="radio" name="category" checked={!filters.category} onChange={() => update({ category: '' })} label="كل الأقسام" />
          </li>
          {facets.categories.map((c) => (
            <li key={c.slug}>
              <CheckRow
                type="radio"
                name="category"
                checked={filters.category === c.slug}
                disabled={c.count === 0 && filters.category !== c.slug}
                onChange={() => update({ category: c.slug })}
                label={c.name}
                count={c.count}
              />
              {c.children.length > 0 && (filters.category === c.slug || c.children.some((ch) => ch.slug === filters.category)) && (
                <ul className="pr-6 border-r-2 border-pink-100 mr-2 my-1 space-y-0.5">
                  {c.children.map((ch) => (
                    <li key={ch.slug}>
                      <CheckRow type="radio" name="sub-category" checked={filters.category === ch.slug} onChange={() => update({ category: ch.slug })} label={ch.name} count={ch.count} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Section>

      {/* Price (product_variants.price_cents) */}
      <Section title="السعر" badge={priceActive ? 1 : 0}>
        <PriceFilter
          min={filters.minPrice}
          max={filters.maxPrice}
          bounds={facets.priceBounds}
          onApply={(minPrice, maxPrice) => update({ minPrice, maxPrice })}
        />
        {priceActive && (
          <button type="button" onClick={() => update({ minPrice: null, maxPrice: null })} className="mt-2 text-xs font-bold text-slate-500 hover:text-pink-600">
            إلغاء فلتر السعر
          </button>
        )}
      </Section>

      {/* Skin type (products.skin_type): shows once products have it */}
      {facets.skinTypes.length > 0 && (
        <Section title="نوع البشرة" badge={filters.skinTypes.length}>
          <div className="space-y-0.5">
            {facets.skinTypes.map((s) => (
              <CheckRow
                key={s.value}
                checked={filters.skinTypes.includes(s.value)}
                disabled={s.count === 0 && !filters.skinTypes.includes(s.value)}
                onChange={() => toggleIn('skinTypes', s.value)}
                label={s.label}
                count={s.count}
              />
            ))}
          </div>
        </Section>
      )}

      {/* Brand: shows once products have a brand */}
      {facets.brands.length > 0 && (
        <Section title="الماركة" badge={filters.brands.length}>
          <BrandFilter brands={facets.brands} selected={filters.brands} onToggle={(b) => toggleIn('brands', b)} />
        </Section>
      )}

      {/* Rating */}
      {facets.ratings.length > 0 && (
        <Section title="التقييم" badge={filters.rating ? 1 : 0}>
          <div className="space-y-0.5">
            {facets.ratings.map((r) => (
              <CheckRow
                key={r.value}
                type="radio"
                name="rating"
                checked={filters.rating === r.value}
                disabled={r.count === 0 && filters.rating !== r.value}
                onChange={() => update({ rating: filters.rating === r.value ? 0 : r.value })}
                label={
                  <span className="flex items-center gap-1.5">
                    <Stars n={r.value} /> <span>فأكثر</span>
                  </span>
                }
                count={r.count}
              />
            ))}
          </div>
        </Section>
      )}

      {/* Offers / stock / featured */}
      {facets.toggles.length > 0 && (
        <Section title="العروض والتوفر" badge={facets.toggles.filter((t) => filters[t.key]).length}>
          <div className="divide-y divide-slate-50">
            {facets.toggles.map((t) => (
              <Switch key={t.key} checked={filters[t.key]} onChange={() => update({ [t.key]: !filters[t.key] })} label={t.label} count={t.count} />
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
