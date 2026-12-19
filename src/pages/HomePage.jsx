import Seo from '../components/Seo';
import HeroSection from '../components/HeroSection';
import FeaturesSection from '../components/FeaturesSection';
import MainDepartment from '../components/MainDepartment';
import PestSeler from '../components/PestSeler';
import OffersSection from '../components/OffersSesction';
import ShopByConcern from '../components/ShopByConcern';
import SkinQuizBanner from '../components/SkinQuizBanner';
import ProudctSection from '../components/ProudctSection';
import TradeMarks from '../components/TradeMarks';
import RateSection from '../components/rate/RateSection';
import BeautyTipsBlog from '../components/BeautyTipsBlog';
import FAQAccordion from '../components/FAQAccordion';

// Section order: message -> trust -> browse -> best sellers -> offers -> personal help -> more products -> social proof -> content -> questions
export default function HomePage() {
  return (
    <>
      <Seo
        title="منتجات عناية بالبشرة ومستحضرات تجميل أصلية"
        description="متجر مكه لمستحضرات التجميل والعناية بالبشرة والشعر: منتجات أصلية 100%، شحن سريع لكل المحافظات، والدفع عند الاستلام."
        path="/"
      />
      <HeroSection />
      <FeaturesSection />
      <MainDepartment />
      <PestSeler />
      <OffersSection />
      <ShopByConcern />
      <SkinQuizBanner />
      <ProudctSection />
      <TradeMarks />
      <RateSection />
      <BeautyTipsBlog />
      <FAQAccordion />
    </>
  );
}
