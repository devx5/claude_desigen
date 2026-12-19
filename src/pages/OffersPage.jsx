import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Tag } from 'lucide-react';
import Seo from '../components/Seo';
import ProductCard from '../components/allproducts/ProductCard';
import ProductsSkeleton from '../components/allproducts/ProductsSkeleton';
import { useOffers } from '../hooks/useOffers';
import { useCart, cartItemFromProduct } from '../context/cartContextValue';

const OFFERS_LIMIT = 48;

// Every product on offer now, biggest discount first. Prices and discounts come from the backend.
export default function OffersPage() {
  const { items, loading } = useOffers(OFFERS_LIMIT);
  const { addItem } = useCart();
  const [added, setAdded] = useState({});
  const timers = useRef({});

  useEffect(() => {
    const map = timers.current;
    return () => Object.values(map).forEach(clearTimeout);
  }, []);

  const handleAdd = (product) => {
    addItem(cartItemFromProduct(product));
    setAdded((prev) => ({ ...prev, [product.id]: true }));
    clearTimeout(timers.current[product.id]);
    timers.current[product.id] = setTimeout(() => setAdded((prev) => ({ ...prev, [product.id]: false })), 2000);
  };

  return (
    <div className="px-4 py-8 bg-gradient-to-b from-brand-light to-brand-500 min-h-screen" dir="rtl">
      <Seo
        title="الخصومات والعروض"
        description="كل عروض وخصومات مكه ستور على منتجات العناية بالبشرة والشعر والمكياج الأصلية، مرتبة من الخصم الأكبر."
        path="/offers"
      />
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-wrap items-end justify-between gap-3 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 flex items-center gap-2">
              <Tag className="w-7 h-7 text-pink-600" aria-hidden="true" />
              الخصومات والعروض
            </h1>
            <p className="text-sm text-gray-600 mt-2">أقوى العروض، مرتبة من الخصم الأكبر.</p>
          </div>
          {!loading && items.length > 0 && (
            <span className="text-sm font-bold text-gray-700">{items.length} عرض</span>
          )}
        </header>

        {loading ? (
          <ProductsSkeleton />
        ) : items.length === 0 ? (
          <div className="bg-white/80 rounded-2xl p-12 text-center">
            <p className="text-lg font-bold text-gray-800">مفيش عروض دلوقتي</p>
            <p className="text-sm text-gray-500 mt-2">اشتركي في رسائل مكه تحت عشان يوصلك أول عرض.</p>
            <Link to="/all-products" className="btn btn-primary mt-5 inline-flex">كل المنتجات</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isAdded={Boolean(added[product.id])}
                onAddToCart={handleAdd}
                showDiscount
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
