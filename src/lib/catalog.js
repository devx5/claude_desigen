// Store taxonomy, matching the Laravel tables. Change it here and every page follows.
//
// categories.slug  -> STORE_CATEGORIES[].slug   (CategorySeeder has: skincare, haircare, bodycare, makeup, supplements)
// products.skin_type -> SKIN_TYPES keys          (oily, dry, combination, sensitive, normal, all)
//
// Slugs marked "planned" are not in CategorySeeder yet: add them there when the categories go live.
export const STORE_CATEGORIES = [
  { slug: 'skincare', name: 'العناية بالبشرة' },
  { slug: 'haircare', name: 'العناية بالشعر' },
  { slug: 'makeup', name: 'المكياج' },
  { slug: 'bodycare', name: 'العناية بالجسم' },
  { slug: 'personal-care', name: 'العناية الشخصية' }, // planned
  { slug: 'accessories', name: 'الإكسسوارات' }, // planned
  { slug: 'baby-care', name: 'العناية بالأطفال' }, // planned
  { slug: 'medical-supplies', name: 'المستلزمات' }, // planned
  { slug: 'supplements', name: 'المكملات الغذائية' },
  { slug: 'fragrances', name: 'العطور' }, // planned
];

export const SKIN_TYPES = {
  oily: 'بشرة دهنية',
  dry: 'بشرة جافة',
  combination: 'بشرة مختلطة',
  sensitive: 'بشرة حساسة',
  normal: 'بشرة عادية',
  all: 'لكل أنواع البشرة',
};

// Old links used the Arabic name (?category=العناية بالشعر). They still work.
const NAME_ALIASES = {
  'المكياج والاكسسوارات': 'makeup',
  'المستلزمات والمكملات': 'supplements',
  'المكملات': 'supplements',
};

const BY_SLUG = Object.fromEntries(STORE_CATEGORIES.map((c, i) => [c.slug, { ...c, order: i }]));
const BY_NAME = {
  ...Object.fromEntries(STORE_CATEGORIES.map((c) => [c.name, c.slug])),
  ...NAME_ALIASES,
};

/** Accepts a slug or an Arabic name and returns the slug, or '' */
export function toCategorySlug(value) {
  const v = String(value || '').trim().slice(0, 60);
  if (!v) return '';
  if (BY_NAME[v]) return BY_NAME[v];
  return /^[a-z0-9-]+$/.test(v) ? v : '';
}

export function categoryName(slug, fallback) {
  return BY_SLUG[slug]?.name || fallback || slug;
}

export function categoryOrder(slug) {
  return BY_SLUG[slug]?.order ?? 999;
}

// "Shop by concern" on the home page. Each concern opens the products page with existing filters.
// Backend plan (needs approval): a `concerns` table linked to products, then `filters` becomes { concern: slug }.
export const STORE_CONCERNS = [
  {
    slug: 'acne',
    title: 'حب الشباب والعيوب',
    description: 'تنقية وتنظيف عميق للبشرة',
    filters: { category: 'skincare', skin_type: 'oily' },
  },
  {
    slug: 'dryness',
    title: 'الجفاف والترطيب',
    description: 'استعادة النضارة والنعومة',
    filters: { category: 'skincare', skin_type: 'dry' },
  },
  {
    slug: 'brightening',
    title: 'الهالات والتفتيح',
    description: 'توحيد لون البشرة والإشراق',
    filters: { category: 'skincare' },
  },
  {
    slug: 'hair-loss',
    title: 'تساقط وتقوية الشعر',
    description: 'تغذية البصيلات وتكثيف الشعر',
    filters: { category: 'haircare' },
  },
];

/** Products page link for a concern, e.g. /all-products?category=skincare&skin_type=oily */
export function concernLink(concern) {
  return `/all-products?${new URLSearchParams(concern.filters).toString()}`;
}
