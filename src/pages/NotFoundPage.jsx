import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Home, ShoppingBag, Tag } from 'lucide-react';
import Seo from '../components/Seo';

// Any address that doesn't exist lands here (instead of silently opening the home page),
// so visitors know the link is wrong and Google doesn't index it as a duplicate of the home page.
export default function NotFoundPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const search = (e) => {
    e.preventDefault();
    const term = q.trim().slice(0, 80);
    if (term) navigate(`/all-products?q=${encodeURIComponent(term)}`);
  };

  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-[75vh] px-4 py-16 flex items-center" dir="rtl">
      <Seo title="الصفحة مش موجودة" noindex />
      <div className="max-w-lg mx-auto w-full text-center rounded-3xl bg-white/70 backdrop-blur-md border border-white/60 shadow-[0_20px_50px_-30px_rgba(30,60,50,0.5)] p-8">
        <p className="text-6xl font-black text-pink-600" aria-hidden="true">404</p>
        <h1 className="text-2xl font-bold text-gray-900 mt-3">الصفحة دي مش موجودة</h1>
        <p className="text-sm text-gray-600 mt-2">
          يمكن اللينك اتكتب غلط أو الصفحة اتنقلت. دوري على اللي محتاجاه أو ارجعي للرئيسية.
        </p>

        <form onSubmit={search} className="flex gap-2 mt-6" role="search">
          <label htmlFor="nf-search" className="sr-only">ابحثي عن منتج</label>
          <input
            id="nf-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            maxLength={80}
            placeholder="ابحثي عن منتج..."
            className="flex-1 min-w-0 bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-right focus:outline-none focus:border-pink-500"
          />
          <button type="submit" aria-label="بحث" className="btn btn-primary px-4">
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <div className="grid grid-cols-3 gap-2 mt-6 text-xs font-bold">
          <Link to="/" className="flex flex-col items-center gap-1.5 rounded-xl bg-white/80 hover:bg-white p-3 text-gray-800 transition">
            <Home className="w-5 h-5 text-pink-600" aria-hidden="true" /> الرئيسية
          </Link>
          <Link to="/all-products" className="flex flex-col items-center gap-1.5 rounded-xl bg-white/80 hover:bg-white p-3 text-gray-800 transition">
            <ShoppingBag className="w-5 h-5 text-pink-600" aria-hidden="true" /> كل المنتجات
          </Link>
          <Link to="/offers" className="flex flex-col items-center gap-1.5 rounded-xl bg-white/80 hover:bg-white p-3 text-gray-800 transition">
            <Tag className="w-5 h-5 text-pink-600" aria-hidden="true" /> العروض
          </Link>
        </div>
      </div>
    </div>
  );
}
