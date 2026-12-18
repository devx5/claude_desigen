import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';

const faqs = [
  {
    id: 1,
    question: 'هل جميع المنتجات في المتجر أصلية 100%؟',
    answer: 'نعم، جميع منتجاتنا أصلية وتأتي مباشرة من الوكلاء المعتمدين والمصانع الرسمية للعلامات التجارية.',
  },
  {
    id: 2,
    question: 'كم تستغرق مدة التوصيل والطلب؟',
    answer: 'يستغرق التوصيل داخل القاهرة والجيزة من 24 إلى 48 ساعة، وللباقي المحافظات خلال 2 إلى 4 أيام عمل.',
  },
  {
    id: 3,
    question: 'ما هي سياسة الاستبدال والاسترجاع؟',
    answer: 'يحق لكِ استبدال أو استرجاع أي منتج خلال 14 يوماً من تاريخ الاستلام بشرط أن يكون المنتج في حالته الأصلية ولم يتم فتحه.',
  },
  {
    id: 4,
    question: 'كيف يمكنني معرفة المنتج المناسب لنوع بشرتي؟',
    answer: 'يمكنكِ استخدام بنر "مستشار البشرة الذكي" في أعلى الصفحة أو التواصل مع فريق خبيرات التجميل لدينا عبر الواتساب لتلقي استشارة مجانية.',
  },
];

// Structured data so Google can show the questions directly in search results
const faqJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
});

export default function FAQAccordion() {
  const [openId, setOpenId] = useState(null);

  const toggleFAQ = (id) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section className="section bg-gradient-to-b from-brand-light to-brand-500 ">
      <script type="application/ld+json">{faqJsonLd}</script>
      <div className="container-page">
        <div className="panel max-w-3xl mx-auto">
          <SectionHeading
            title="الأسئلة الشائعة"
            subtitle="إجابات على أكثر الاستفسارات التي تهمك قبل الشراء"
          />

          <div className="flex flex-col gap-3">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              const panelId = `faq-panel-${faq.id}`;
              return (
                <div
                  key={faq.id}
                  className="border border-slate-200 rounded-2xl overflow-hidden transition-all duration-200"
                >
                  <button
                    type="button"
                    onClick={() => toggleFAQ(faq.id)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="w-full text-start p-4 sm:p-5 bg-slate-50/50 hover:bg-slate-50 active:bg-slate-50 flex items-center justify-between gap-4 font-bold text-slate-800 text-base cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-5 h-5 shrink-0 text-pink-600 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div id={panelId} className="p-4 sm:p-5 bg-white border-t border-slate-100 text-slate-600 text-sm sm:text-base leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
