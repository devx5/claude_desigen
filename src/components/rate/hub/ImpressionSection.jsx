import { useState } from 'react';
import { Smile, Meh, Frown } from 'lucide-react';

const IMPRESSIONS = [
  {
    id: 'great',
    label: 'ممتازة',
    toastText: (brand) => `سعداء جداً إن تجربتك مع ${brand} كانت ممتازة!`,
    activeClass: 'bg-brand-50 border-brand-300 text-brand-800',
    icon: <Smile className="w-5 h-5" />,
  },
  {
    id: 'okay',
    label: 'متوسطة',
    toastText: (brand) => `شكراً لمشاركتك انطباعك، بنشتغل دايماً على تحسين ${brand}.`,
    activeClass: 'bg-amber-50 border-amber-300 text-amber-800',
    icon: <Meh className="w-5 h-5" />,
  },
  {
    id: 'poor',
    label: 'تحتاج تحسين',
    toastText: () => 'نأسف لأي قصور — يمكنك كتابة تفاصيل الملاحظة للإدارة بالأسفل.',
    activeClass: 'bg-accent-50 border-accent-300 text-accent-800',
    icon: <Frown className="w-5 h-5" />,
  },
];

export default function ImpressionSection({ brandName, onShowToast }) {
  const [selected, setSelected] = useState('');
  const safeBrand = String(brandName || 'المتجر').trim().slice(0, 60) || 'المتجر';

  const handleSelect = (item) => {
    if (!item) return;
    setSelected(item.id);
    if (typeof onShowToast === 'function') {
      onShowToast(item.toastText(safeBrand));
    }
  };

  return (
    <section aria-label="انطباع سريع عن التجربة" className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-800">انطباع سريع عن الطلب والخدمة</h2>
        {selected && (
          <span className="text-[11px] font-bold text-gray-500">تم تسجيل انطباعك</span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {IMPRESSIONS.map((item) => {
          const isSelected = selected === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-2xl border text-xs font-bold transition cursor-pointer active:scale-[0.98] ${
                isSelected
                  ? item.activeClass
                  : 'bg-gray-50/90 hover:bg-gray-100 border-gray-200/80 text-gray-700'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}