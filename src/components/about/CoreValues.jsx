import quality from '../../assets/img/aboutIcon/quality.svg';
import cleanProuduct from '../../assets/img/aboutIcon/cleanProuduct.svg';
import specialTest from '../../assets/img/aboutIcon/specialTest.svg';
const values = [
  {
    id: 1,
    title: 'أصالة وجودة 100%',
    description: 'نتعامل مباشرة مع الموزعين والوكلاء المعتمدين لضمان وصول المنتج الأصلي تماماً لكِ.',
    icon: quality,
    bgCard: 'bg-brand-50/60',
    borderColor: 'border-brand-100 hover:border-brand-300',
    iconBg: 'bg-brand-100 text-brand-600',
  },
  {
    id: 2,
    title: 'اختيار بعناية',
    description: 'نختار منتجات مرخّصة من علامات معروفة، ومكوناتها مكتوبة بوضوح لتختاري ما يناسبكِ.',
    icon: cleanProuduct,
    bgCard: 'bg-accent-50/60',
    borderColor: 'border-accent-100 hover:border-accent-300',
    iconBg: 'bg-accent-100 text-accent-600',
  },
  {
    id: 3,
    title: 'مساعدة في الاختيار',
    description: 'فريقنا يرد على أسئلتكِ عبر واتساب، واختبار البشرة يساعدكِ على معرفة الروتين المناسب لكِ.',
    icon: specialTest,
    bgCard: 'bg-brand-50/60',
    borderColor: 'border-brand-100 hover:border-brand-300',
    iconBg: 'bg-brand-100 text-brand-600',
  },
  {
    id: 4,
    title: 'شفافية وأمانة كاملة',
    description: 'نوضح كافة تفاصيل المكونات وطريقة الاستخدام بكل أمانة ووضوح قبل اتخاذ قرار الشراء.',
    icon: quality,
    bgCard: 'bg-accent-50/60',
    borderColor: 'border-accent-100 hover:border-accent-300',
    iconBg: 'bg-accent-100 text-accent-600',
  },
];

export default function CoreValues() {
  return (
    <section className="py-16 bg-gradient-to-b from-brand-500 to-brand-light ">
      <div className="container mx-auto px-4">
        {/* العنوان */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <span className="block text-xs font-bold tracking-widest text-pink-600 uppercase">
            مبادئنا
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mt-3">
            القيم التي نلتزم بها معكم
          </h2>
          <p className="text-sm text-slate-500 mt-3">
            الأعمدة الأساسية التي نعتمد عليها في اختيار كل منتج وتجربة نقدمها لكِ
          </p>
        </div>

        {/* شبكة الكروت */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map((item) => (
            <div
              key={item.id}
              className={`p-6 rounded-2xl border transition-all duration-300 hover:-translate-y-1.5 shadow-sm hover:shadow-md active:shadow-md ${item.bgCard} ${item.borderColor}`}
            >
              <img loading="lazy" decoding="async" src={item.icon} alt={item.title}
              
                className={`w-10 h-10 rounded-2xl flex items-start justify-start text-2xl mb-5 shadow-sm `}
              />
             
              <h3 className="font-bold text-slate-800 text-lg mb-2 text-right">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-right">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}