import Seo from '../components/Seo';
import FAQAccordion from '../components/FAQAccordion';

// The same questions as the home page, on their own page for the footer "الأسئلة الشائعة" link.
export default function FaqPage() {
  return (
    <div dir="rtl">
      <Seo
        title="الأسئلة الشائعة"
        description="إجابات أسئلتك عن منتجات مكه ستور الأصلية، مدة التوصيل، الاستبدال والاسترجاع، واختيار المنتج المناسب لبشرتك."
        path="/faq"
      />
      <h1 className="sr-only">الأسئلة الشائعة</h1>
      <FAQAccordion />
    </div>
  );
}
