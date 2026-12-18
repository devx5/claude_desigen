// Product filtering, sorting and facet counts. Pure functions (no React).
//
// The URL keys are the same names the Laravel endpoint should accept, so when the backend is ready
// the page can send location.search as-is:  GET /api/v1/products?category=skincare&min_price=100&sort=price_asc
//
//   q            text search (name)
//   category     categories.slug (a parent slug also matches its sub-categories)
//   min_price    EGP (backend: price_cents >= min_price * 100, on the cheapest active variant)
//   max_price    EGP
//   skin_type    products.skin_type, comma separated: oily,dry
//   brand        comma separated (no brand column in the backend yet)
//   rating       minimum average rating: 4 = "4 stars and up"
//   on_sale      1 = compare_at_price_cents > price_cents
//   in_stock     1 = sum(available_qty - reserved_qty) > 0
//   featured     1 = products.is_featured
//   sort         newest | price_asc | price_desc | top_rated | discount
import { toCategorySlug, categoryName, categoryOrder, SKIN_TYPES } from './catalog';
import { formatPrice } from './format';

export const SORT_OPTIONS = [
  { value: '', label: 'الأكثر صلة' },
  { value: 'newest', label: 'الأحدث' },
  { value: 'price_asc', label: 'السعر: من الأقل للأعلى' },
  { value: 'price_desc', label: 'السعر: من الأعلى للأقل' },
  { value: 'top_rated', label: 'الأعلى تقييمًا' },
  { value: 'discount', label: 'أكبر خصم' },
];
const SORT_VALUES = new Set(SORT_OPTIONS.map((o) => o.value));

export const EMPTY_FILTERS = {
  q: '',
  category: '',
  minPrice: null,
  maxPrice: null,
  skinTypes: [],
  brands: [],
  rating: 0,
  onSale: false,
  inStock: false,
  featured: false,
  sort: '',
};

const list = (v) =>
  String(v || '')
    .split(',')
    .map((s) => s.trim().slice(0, 40))
    .filter(Boolean)
    .slice(0, 20);

const price = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n), 10_000_000) : null;
};

/** URLSearchParams -> filters (everything validated: the URL is user input) */
export function parseFilters(sp) {
  const minPrice = price(sp.get('min_price'));
  let maxPrice = price(sp.get('max_price'));
  if (minPrice != null && maxPrice != null && maxPrice < minPrice) maxPrice = null;
  const rating = Number(sp.get('rating'));
  const sort = sp.get('sort') || '';
  return {
    q: String(sp.get('q') || '').slice(0, 100),
    category: toCategorySlug(sp.get('category')),
    minPrice,
    maxPrice,
    skinTypes: list(sp.get('skin_type')).filter((s) => SKIN_TYPES[s]),
    brands: list(sp.get('brand')),
    rating: [3, 4].includes(rating) ? rating : 0,
    onSale: sp.get('on_sale') === '1',
    inStock: sp.get('in_stock') === '1',
    featured: sp.get('featured') === '1',
    sort: SORT_VALUES.has(sort) ? sort : '',
  };
}

/** filters -> URLSearchParams (defaults left out so links stay short) */
export function filtersToParams(f) {
  const sp = new URLSearchParams();
  if (f.q?.trim()) sp.set('q', f.q.trim());
  if (f.category) sp.set('category', f.category);
  if (f.minPrice != null) sp.set('min_price', String(f.minPrice));
  if (f.maxPrice != null) sp.set('max_price', String(f.maxPrice));
  if (f.skinTypes?.length) sp.set('skin_type', f.skinTypes.join(','));
  if (f.brands?.length) sp.set('brand', f.brands.join(','));
  if (f.rating) sp.set('rating', String(f.rating));
  if (f.onSale) sp.set('on_sale', '1');
  if (f.inStock) sp.set('in_stock', '1');
  if (f.featured) sp.set('featured', '1');
  if (f.sort) sp.set('sort', f.sort);
  return sp;
}

const inCategory = (p, slug) => p.categorySlug === slug || p.parentCategorySlug === slug;

/** Does a product pass every filter except `skip` (used for facet counts)? */
function matches(p, f, skip) {
  if (skip !== 'q' && f.q) {
    const q = f.q.trim().toLowerCase();
    const hay = `${p.title} ${p.brand || ''} ${p.categoryName || ''}`.toLowerCase();
    if (q && !hay.includes(q)) return false;
  }
  if (skip !== 'category' && f.category && !inCategory(p, f.category)) return false;
  if (skip !== 'price') {
    if (f.minPrice != null && p.price < f.minPrice) return false;
    if (f.maxPrice != null && p.price > f.maxPrice) return false;
  }
  if (skip !== 'skinTypes' && f.skinTypes.length && !f.skinTypes.includes(p.skinType)) return false;
  if (skip !== 'brands' && f.brands.length && !f.brands.includes(p.brand)) return false;
  if (skip !== 'rating' && f.rating && !(p.rating >= f.rating)) return false;
  if (skip !== 'onSale' && f.onSale && !p.onSale) return false;
  if (skip !== 'inStock' && f.inStock && p.inStock === false) return false;
  if (skip !== 'featured' && f.featured && !p.isFeatured) return false;
  return true;
}

const SORTERS = {
  newest: (a, b) => (Date.parse(b.createdAt) || b.id || 0) - (Date.parse(a.createdAt) || a.id || 0),
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  top_rated: (a, b) => b.rating - a.rating,
  discount: (a, b) => b.discountPercent - a.discountPercent,
};

export function applyFilters(products, f) {
  const result = products.filter((p) => matches(p, f));
  if (SORTERS[f.sort]) return result.sort(SORTERS[f.sort]);
  if (f.q) {
    // relevance: names that start with the search text first
    const q = f.q.trim().toLowerCase();
    return result.sort((a, b) => Number(b.title.toLowerCase().startsWith(q)) - Number(a.title.toLowerCase().startsWith(q)));
  }
  return result;
}

function countBy(items, keyFn) {
  const map = new Map();
  for (const it of items) {
    const k = keyFn(it);
    if (k) map.set(k, (map.get(k) || 0) + 1);
  }
  return map;
}

/** Options and counts for every filter section, based on the real data */
export function buildFacets(products, f) {
  const forCategory = products.filter((p) => matches(p, f, 'category'));
  const topCounts = countBy(forCategory, (p) => p.parentCategorySlug || p.categorySlug);
  const names = new Map(products.map((p) => [p.categorySlug, p.categoryName]));
  products.forEach((p) => p.parentCategorySlug && names.set(p.parentCategorySlug, p.parentCategoryName));
  const topSlugs = new Set(products.map((p) => p.parentCategorySlug || p.categorySlug).filter(Boolean));
  if (f.category && !products.some((p) => p.categorySlug === f.category)) topSlugs.add(f.category);

  const categories = [...topSlugs]
    .map((slug) => {
      const children = [...countBy(forCategory.filter((p) => p.parentCategorySlug === slug), (p) => p.categorySlug)]
        .map(([s, count]) => ({ slug: s, name: categoryName(s, names.get(s)), count }));
      return { slug, name: categoryName(slug, names.get(slug)), count: topCounts.get(slug) || 0, children };
    })
    .sort((a, b) => categoryOrder(a.slug) - categoryOrder(b.slug) || b.count - a.count);

  const forSkin = products.filter((p) => matches(p, f, 'skinTypes'));
  const skinCounts = countBy(forSkin, (p) => p.skinType);
  const skinTypes = Object.entries(SKIN_TYPES)
    .filter(([key]) => skinCounts.has(key) || f.skinTypes.includes(key))
    .map(([key, label]) => ({ value: key, label, count: skinCounts.get(key) || 0 }));

  const forBrand = products.filter((p) => matches(p, f, 'brands'));
  const brandCounts = countBy(forBrand, (p) => p.brand);
  const allBrands = new Set([...products.map((p) => p.brand).filter(Boolean), ...f.brands]);
  const brands = [...allBrands]
    .map((b) => ({ value: b, label: b, count: brandCounts.get(b) || 0 }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const forRating = products.filter((p) => matches(p, f, 'rating'));
  const hasRatings = products.some((p) => p.rating > 0);
  const ratings = hasRatings
    ? [4, 3].map((r) => ({ value: r, count: forRating.filter((p) => p.rating >= r).length }))
    : [];

  const count = (skip, test) => products.filter((p) => matches(p, f, skip) && test(p)).length;
  const toggles = [
    { key: 'onSale', label: 'العروض والخصومات', count: count('onSale', (p) => p.onSale), show: products.some((p) => p.onSale) },
    { key: 'inStock', label: 'المتوفر فقط', count: count('inStock', (p) => p.inStock !== false), show: products.some((p) => p.inStock === false) || f.inStock },
    { key: 'featured', label: 'منتجات مميزة', count: count('featured', (p) => p.isFeatured), show: products.some((p) => p.isFeatured) || f.featured },
  ].filter((t) => t.show || f[t.key]);

  const prices = products.map((p) => p.price).filter((n) => n > 0);
  const priceBounds = prices.length ? { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) } : { min: 0, max: 0 };

  return { categories, skinTypes, brands, ratings, toggles, priceBounds };
}

/** Quick price ranges that fit the data, e.g. "أقل من 250" */
export function priceRanges({ min, max }) {
  const steps = [50, 100, 250, 500, 1000, 2500, 5000, 10000].filter((s) => s > min && s < max);
  if (steps.length === 0) return [];
  const picked = steps.length > 4 ? [steps[0], steps[Math.floor(steps.length / 3)], steps[Math.floor((2 * steps.length) / 3)], steps.at(-1)] : steps;
  const uniq = [...new Set(picked)];
  return [
    { min: null, max: uniq[0], label: `أقل من ${formatPrice(uniq[0])}` },
    ...uniq.slice(1).map((s, i) => ({ min: uniq[i], max: s, label: `${formatPrice(uniq[i])} - ${formatPrice(s)}` })),
    { min: uniq.at(-1), max: null, label: `أكثر من ${formatPrice(uniq.at(-1))}` },
  ];
}

/** The chips shown above the products: each one knows how to remove itself */
export function activeChips(f) {
  const chips = [];
  if (f.q) chips.push({ id: 'q', label: `بحث: "${f.q}"`, remove: { q: '' } });
  if (f.category) chips.push({ id: 'category', label: categoryName(f.category), remove: { category: '' } });
  if (f.minPrice != null || f.maxPrice != null) {
    const label =
      f.minPrice != null && f.maxPrice != null
        ? `${formatPrice(f.minPrice)} - ${formatPrice(f.maxPrice)}`
        : f.minPrice != null
          ? `من ${formatPrice(f.minPrice)}`
          : `حتى ${formatPrice(f.maxPrice)}`;
    chips.push({ id: 'price', label, remove: { minPrice: null, maxPrice: null } });
  }
  f.skinTypes.forEach((s) =>
    chips.push({ id: `skin-${s}`, label: SKIN_TYPES[s], remove: { skinTypes: f.skinTypes.filter((x) => x !== s) } })
  );
  f.brands.forEach((b) => chips.push({ id: `brand-${b}`, label: b, remove: { brands: f.brands.filter((x) => x !== b) } }));
  if (f.rating) chips.push({ id: 'rating', label: `${f.rating} نجوم فأكثر`, remove: { rating: 0 } });
  if (f.onSale) chips.push({ id: 'onSale', label: 'العروض', remove: { onSale: false } });
  if (f.inStock) chips.push({ id: 'inStock', label: 'المتوفر فقط', remove: { inStock: false } });
  if (f.featured) chips.push({ id: 'featured', label: 'مميز', remove: { featured: false } });
  return chips;
}
