import Seo from '../components/Seo';
import HeroStory from '../components/about/HeroStory';
import CoreValues from '../components/about/CoreValues';
import StatsCounter from '../components/about/StatsCounter';
import QualityPromise from '../components/about/QualityPromise';

export default function AboutPage() {
  return (
    <div className="about_pages">
      <Seo title="من نحن" description="تعرّفي على متجر مكه، قيمنا، ومنتجاتنا الأصلية." path="/about" />
      <HeroStory />
      <CoreValues />
      <StatsCounter />
      <QualityPromise />
    </div>
  );
}
