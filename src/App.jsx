import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import NavBar from './components/NavBar.jsx';
import HeroSection from './components/HeroSection.jsx';
import ProudctSection from './components/ProudctSection.jsx';
import AllProudcts from './components/allproducts/AllProudcts.jsx';
import RateSection from './components/rate/RateSection.jsx';
import FeaturesSection from './components/FeaturesSection.jsx';
import Footer from './components/Footer.jsx';
import MainDepartment from './components/MainDepartment.jsx';
import PestSeler from './components/PestSeler.jsx';
import TradeMarks from './components/TradeMarks.jsx';
import BeautyTipsBlog from './components/BeautyTipsBlog.jsx';
import ShopByConcern from './components/ShopByConcern.jsx';
import SkinQuizBanner from './components/SkinQuizBanner.jsx';
import FAQAccordion from './components/FAQAccordion.jsx';
import HeroStory from './components/about/HeroStory.jsx';
import CoreValues from './components/about/CoreValues.jsx';
import StatsCounter from './components/about/StatsCounter.jsx';
import QualityPromise from './components/about/QualityPromise.jsx';
import TeamSection from './components/about/TeamSection.jsx';
import ContactHero from './components/contact/ContactHero.jsx';
import ContactForm from './components/contact/ContactForm.jsx';
import ContactInfoCard from './components/contact/ContactInfoCard.jsx';
import ReturnPolicyPage from './components/returnpolixy/ReturnPolicyPage.jsx';
import Cart from './components/Cart.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import Login from './components/auth/LogIn.jsx';
import Register from './components/auth/regester.jsx';
import ProductDetails from './components/details/ProductDetails.jsx';
import RatePage from './components/rate/hub/RatePage.jsx';
import CustomCursor from './components/CustomCursor.jsx';
import CosmeticsGuidePage from './components/CosmeticsGuidePage.jsx';
function App() {
  return (
    <Router>
      <ScrollToTop />
        <CustomCursor/>
      <div className="app">
        <NavBar />
        <Routes>
          <Route
            path="/"
            element={
              <div>
                <HeroSection />
                <PestSeler />
                <TradeMarks />
                <MainDepartment />
                <ProudctSection />
                <ShopByConcern />
                <SkinQuizBanner />
                <BeautyTipsBlog />
                <RateSection />
                <FAQAccordion />
                <FeaturesSection />
              </div>
            }
          />
          <Route path="/cosmetics_guide" element={<CosmeticsGuidePage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/all-products" element={<AllProudcts />} />
          <Route
            path="/about"
            element={
              <div className="about_pages">
                <HeroStory />
                <CoreValues />
                <StatsCounter />
                <QualityPromise />
                <TeamSection />
              </div>
            }
          />
          <Route path="/returnpolicy" element={<ReturnPolicyPage />} />
          <Route
            path="/contact"
            element={
              <div className="contact_pages">
                <ContactHero />
                <ContactInfoCard />
                <ContactForm />
              </div>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/rate" element={<RatePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
    </Router>
  );
}

export default App;