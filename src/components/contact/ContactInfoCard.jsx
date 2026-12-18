import { Phone } from 'lucide-react';
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from '../ui/SocialIcons';

const contactMethods = [
 {
 id: 2,
 title: 'الهاتف',
 detail: '+201062773439',
 subText: 'متاحون يومياً من 9 صباحاً حتى 10 مساءً' ,
 icon: <Phone aria-hidden="true" className="w-8 h-8 md:w-10 md:h-10 text-[#25D366]" />,
 actionText: 'اتصل بنا',
 actionLink: 'tel:+201062773439',
 color: 'bg-emerald-50 border-emerald-100 text-emerald-700',
 },
 {
 id: 1,
 title: 'خدمة العملاء والواتساب',
 detail: '+20 106 277 3439',
 subText: 'نرد على جميع الاستفسارات خلال 24 ساعة',
 icon: <WhatsAppIcon className="text-[32px] md:text-[40px] text-[#25D366]" />,
 actionText: 'مراسلة عبر واتساب',
 actionLink: 'https://wa.me/201062773439',
 color: 'bg-emerald-50 border-emerald-100 text-emerald-700',
 },
 {
 id: 3,
 title: 'صفحه فيسبوك',
 detail: 'المنصوره، مصر',
 subText: 'شارع الجيش، حي شرق',
 icon: <FacebookIcon className="text-[32px] md:text-[40px] text-[#1877F2]" />,
 actionText: 'عرض صفحه فيسبوك',
 actionLink: '#',
 color: 'bg-brand-50 border-brand-100 text-brand-700',
 },
 {
 id: 4,
 title: 'صفحه انستجرام',
 detail: 'المنصوره، مصر',
 subText: 'شارع الجيش، حي شرق',
 icon: <InstagramIcon className="text-[32px] md:text-[40px] text-[#E4405F]" />,
 actionText: 'عرض صفحه انستجرام',
 actionLink: '#',
 color: 'bg-accent-50 border-accent-100 text-accent-700',
 },
 {
 id: 5,
 title: 'صفحه تيكتوك',
 detail: 'المنصوره، مصر',
 subText: 'شارع الجيش، حي شرق',
 icon:  <TikTokIcon className="text-[32px] md:text-[40px]" />,
 actionText: 'عرض صفحه تيكتوك',
 actionLink: '#',
 color: 'bg-brand-50 border-brand-100 text-brand-700',
 },
  {
    id: 6,
    title: 'المقر الرئيسي والمقر الإداري',
    detail: 'المنصوره، مصر',
    subText: 'شارع الجيش، حي شرق',
    icon: '📍',
    actionText: 'عرض على الخريطة',
    actionLink: '#',
    color: 'bg-accent-50 border-accent-100 text-accent-700',
  },
];

export default function ContactInfoCards() {
  return (
    <section className="py-12 bg-gradient-to-b from-brand-light to-brand-500">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto shadow-lg rounded-3xl p-6 bg-white/30 border border-gray-200">
          {contactMethods.map((item) => (
            <div
              key={item.id}
              className={`p-6 rounded-2xl border text-center transition-all duration-300 hover:-translate-y-1 active:-translate-y-1 ${item.color}`}
            >
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="font-bold text-slate-800 text-lg mb-1">{item.title}</h3>
              <p className="font-extrabold text-slate-900 text-base mb-1" dir="ltr">
                {item.detail}
              </p>
              <p className="text-xs text-slate-500 pb-3">{item.subText}</p>
              <a
                href={item.actionLink}
                target="_blank"
                rel="noreferrer"
                className="inline-block px-4 py-2 bg-white rounded-xl text-xs font-bold shadow-sm border border-slate-200 hover:bg-slate-50 active:bg-slate-100 transition"
              >
                {item.actionText}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}