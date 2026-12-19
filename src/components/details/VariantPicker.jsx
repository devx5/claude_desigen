/**
 * Shade / size choices on the product page. Shows only when the server sends variants.
 * variants: normalized list (services/products normalizeVariants). Each row is one sellable choice.
 * selected: the chosen variant. onSelect(variant).
 */
const uniq = (list) => [...new Set(list.filter(Boolean))];

export default function VariantPicker({ variants, selected, onSelect }) {
  if (!variants?.length) return null;

  const colors = uniq(variants.map((v) => v.color));
  const sizes = uniq(variants.map((v) => v.size));
  const current = { color: selected?.color || '', size: selected?.size || '' };

  // Best match when one value changes: keep the other choice if possible, prefer what is in stock
  const pick = (dim, value) => {
    const other = dim === 'color' ? 'size' : 'color';
    const same = variants.filter((v) => v[dim] === value);
    const keep = same.filter((v) => !current[other] || v[other] === current[other]);
    const next = keep.find((v) => v.inStock) || same.find((v) => v.inStock) || keep[0] || same[0];
    if (next) onSelect(next);
  };

  const available = (dim, value) => {
    const other = dim === 'color' ? 'size' : 'color';
    return variants.some((v) => v[dim] === value && v.inStock && (!current[other] || v[other] === current[other]));
  };

  const hexOf = (color) => variants.find((v) => v.color === color && v.colorHex)?.colorHex || '';

  return (
    <div className="space-y-4 pt-4">
      {colors.length > 0 && (
        <fieldset>
          <legend className="text-sm font-bold text-gray-800 mb-2">
            اللون: <span className="font-normal text-gray-600">{current.color || 'اختاري'}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => {
              const active = current.color === c;
              const ok = available('color', c);
              const hex = hexOf(c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${c}${ok ? '' : ' (غير متوفر)'}`}
                  title={c}
                  onClick={() => pick('color', c)}
                  className={`relative min-h-10 rounded-full border-2 transition cursor-pointer flex items-center gap-2 ${
                    hex ? 'w-10 h-10 justify-center' : 'px-4 text-sm font-bold'
                  } ${active ? 'border-pink-600 ring-2 ring-pink-100' : 'border-gray-200 hover:border-pink-300'} ${ok ? '' : 'opacity-50'}`}
                >
                  {hex ? (
                    <span className="w-7 h-7 rounded-full border border-black/10" style={{ backgroundColor: hex }} aria-hidden="true" />
                  ) : (
                    <span className={ok ? 'text-gray-800' : 'text-gray-400 line-through'}>{c}</span>
                  )}
                  {hex && !ok && <span className="absolute inset-0 m-auto w-[2px] h-9 bg-gray-400 rotate-45 rounded" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="text-sm font-bold text-gray-800 mb-2">
            الحجم: <span className="font-normal text-gray-600">{current.size || 'اختاري'}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((sz) => {
              const active = current.size === sz;
              const ok = available('size', sz);
              return (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${sz}${ok ? '' : ' (غير متوفر)'}`}
                  onClick={() => pick('size', sz)}
                  className={`min-h-10 px-4 rounded-xl border-2 text-sm font-bold transition cursor-pointer ${
                    active ? 'border-pink-600 bg-pink-50 text-pink-700' : 'border-gray-200 text-gray-800 hover:border-pink-300'
                  } ${ok ? '' : 'text-gray-400 line-through opacity-60'}`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}
