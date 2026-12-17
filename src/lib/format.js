// One place for formatting prices across the site.
// The currency comes from env so it changes in one spot, not in every component.
const CURRENCY = import.meta.env.VITE_CURRENCY || 'EGP';

const priceFormatter = new Intl.NumberFormat('ar-EG-u-nu-latn', {
  style: 'currency',
  currency: CURRENCY,
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

/** formatPrice(250) => "250 ج.م." */
export function formatPrice(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value) || value < 0) return '';
  return priceFormatter.format(value);
}
