import Seo from '../components/Seo';
import ContactHero from '../components/contact/ContactHero';
import ContactInfoCard from '../components/contact/ContactInfoCard';
import ContactForm from '../components/contact/ContactForm';

export default function ContactPage() {
  return (
    <div className="contact_pages">
      <Seo title="اتصل بنا" description="تواصلي مع خدمة عملاء متجر مكه عبر الهاتف أو واتساب أو السوشيال ميديا، متاحين 24/7." path="/contact" />
      <ContactHero />
      <ContactInfoCard />
      <ContactForm />
    </div>
  );
}
