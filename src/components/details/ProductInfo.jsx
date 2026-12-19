import { ChevronDown } from 'lucide-react';
import { categoryName } from '../../lib/catalog';

function Block({ title, open, children }) {
  return (
    <details open={open} className="group border-b border-gray-100 last:border-0">
      <summary className="flex items-center justify-between gap-3 py-4 cursor-pointer list-none text-base font-bold text-gray-900 hover:text-pink-600 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="w-5 h-5 text-gray-400 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="pb-5 text-sm text-gray-700 leading-relaxed">{children}</div>
    </details>
  );
}

/** Product details: full description, how to use, ingredients and a specs table. Empty parts are hidden. */
export default function ProductInfo({ product }) {
  const description = String(product.description || '').trim();
  const howToUse = String(product.howToUse || '').trim();
  const ingredients = String(product.ingredients || '').trim();
  const category = product.categoryName || categoryName(product.category, '');

  const specs = [
    ['الماركة', product.brand],
    ['الفئة', category],
    ['الحجم', product.size],
    ['كود المنتج', product.sku],
  ].filter(([, v]) => String(v || '').trim());

  if (!description && !howToUse && !ingredients && !specs.length) return null;

  return (
    <section aria-labelledby="info-title" className="bg-white/90 rounded-2xl border border-gray-200 shadow-sm px-6 sm:px-8 py-2">
      <h2 id="info-title" className="sr-only">تفاصيل المنتج</h2>
      {description && (
        <Block title="تفاصيل المنتج" open>
          <p className="whitespace-pre-line" dir="auto">{description}</p>
        </Block>
      )}
      {howToUse && (
        <Block title="طريقة الاستخدام">
          <p className="whitespace-pre-line" dir="auto">{howToUse}</p>
        </Block>
      )}
      {ingredients && (
        <Block title="المكونات">
          <p className="whitespace-pre-line" dir="auto">{ingredients}</p>
        </Block>
      )}
      {specs.length > 0 && (
        <Block title="المواصفات" open={!description}>
          <dl className="rounded-xl border border-gray-100 overflow-hidden">
            {specs.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[120px_1fr] even:bg-gray-50">
                <dt className="px-4 py-2.5 text-xs font-bold text-gray-500">{label}</dt>
                <dd className="px-4 py-2.5 text-sm text-gray-900" dir="auto">{value}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}
    </section>
  );
}
