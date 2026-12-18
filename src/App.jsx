import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import Footer from './components/Footer.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import CustomCursor from './components/CustomCursor.jsx';
import HomePage from './pages/HomePage.jsx';

// Every page except the home page loads only when it is opened (code splitting),
// so the first visit downloads much less JavaScript.
const AllProudcts = lazy(() => import('./components/allproducts/AllProudcts.jsx'));
const ProductDetails = lazy(() => import('./components/details/ProductDetails.jsx'));
const Cart = lazy(() => import('./components/Cart.jsx'));
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'));
const ReturnPolicyPage = lazy(() => import('./components/returnpolixy/ReturnPolicyPage.jsx'));
const SkinQuizPage = lazy(() => import('./pages/SkinQuizPage.jsx'));
const SkinRoutinePage = lazy(() => import('./pages/SkinRoutinePage.jsx'));
const Login = lazy(() => import('./components/auth/LogIn.jsx'));
const Register = lazy(() => import('./components/auth/regester.jsx'));
const RatePage = lazy(() => import('./pages/RatePage.jsx'));
const RewardsPage = lazy(() => import('./pages/RewardsPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'));
const OrderPage = lazy(() => import('./pages/OrderPage.jsx'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage.jsx'));
const WishlistPage = lazy(() => import('./pages/WishlistPage.jsx'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage.jsx'));
const BlogPage = lazy(() => import('./pages/BlogPage.jsx'));
const ArticlePage = lazy(() => import('./pages/ArticlePage.jsx'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center" role="status" aria-live="polite">
      <span className="w-10 h-10 rounded-full border-4 border-brand-200 border-t-pink-600 animate-spin" />
      <span className="sr-only">جاري التحميل…</span>
    </div>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <CustomCursor />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:right-2 focus:z-[2000] focus:bg-white focus:px-4 focus:py-2 focus:rounded-lg focus:shadow"
      >
        تخطي إلى المحتوى
      </a>
      <div className="app">
        <NavBar />
        <main id="main">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/skin-quiz" element={<SkinQuizPage />} />
              <Route path="/skin-quiz/result" element={<SkinRoutinePage />} />
              {/* Old beauty advisor link */}
              <Route path="/cosmetics_guide" element={<Navigate to="/skin-quiz" replace />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order/:number" element={<OrderPage />} />
              <Route path="/track-order" element={<TrackOrderPage />} />
              <Route path="/all-products" element={<AllProudcts />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/returnpolicy" element={<ReturnPolicyPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/rate" element={<RatePage />} />
              <Route path="/rewards" element={<RewardsPage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<ArticlePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
      <Footer />
    </Router>
  );
}

export default App;
