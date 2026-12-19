import { Truck, CreditCard, ShieldCheck, Headphones } from 'lucide-react';

// Trust points: shown right under the hero so the customer sees them first
const features = [
  { id: 1, Icon: Truck, title: 'توصيل لكل المحافظات', text: 'من يوم إلى ٤ أيام عمل' },
  { id: 2, Icon: CreditCard, title: 'الدفع عند الاستلام', text: 'أو فودافون كاش' },
  { id: 3, Icon: ShieldCheck, title: 'منتجات أصلية 100%', text: 'من الشركات والوكلاء المعتمدين' },
  { id: 4, Icon: Headphones, title: 'خدمة عملاء على واتساب', text: 'نساعدكِ قبل الطلب وبعده' },
];

export default function FeaturesSection() {
  return (
    <section aria-label="مميزات المتجر" className="py-8 bg-gradient-to-b from-brand-500 to-brand-light ">
      <div className="container-page">
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 bg-white/20 p-3 md:p-6 rounded-2xl shadow-lg">
          {features.map(({ id, Icon, title, text }) => (
            <li
              key={id}
              className="flex flex-col sm:flex-row items-center text-center sm:text-start gap-2 sm:gap-3 rounded-xl bg-gray-50 hover:bg-brand-50/50 active:bg-brand-50/50 transition-colors p-3 md:p-4"
            >
              <span className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center shrink-0">
                <Icon aria-hidden="true" className="w-5 h-5 md:w-6 md:h-6" />
              </span>
              <div className="min-w-0">
                <h3 className="font-bold text-gray-900 text-[13px] sm:text-sm md:text-base leading-snug">{title}</h3>
                <p className="text-caption">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
