import { useContext, useState, useMemo, useRef, useEffect } from 'react';

import hairlogo from '../../assets/img/icon/hairlogo.webp';
import skin from '../../assets/img/icon/skin.webp';
import selfcare from '../../assets/img/icon/selfcare.webp';
import mekup from '../../assets/img/icon/mekup.webp';
import bodycare from '../../assets/img/icon/bodycare.webp';
import accessories from '../../assets/img/icon/accessories.webp';
import babycare from '../../assets/img/icon/babycare.webp';
import medical from '../../assets/img/icon/medical.webp';
import supp from '../../assets/img/icon/supp.webp';

import CategorySection from './CategorySection.jsx';
import MobileFilterBar from './MobileFilterBar.jsx';
import ProductCard from './ProductCard.jsx';
import ProductsSkeleton from './ProductsSkeleton.jsx';

import { ProductsContext } from '../../context/productsContextValue';

import FilterSidebar from '../sideBar/FilterSidebar.jsx';
import FilterDrawer from '../sideBar/FilterDrawer.jsx';

import 'react-loading-skeleton/dist/skeleton.css';

const ALLProudcts = () => {
  const { products, loading } = useContext(ProductsContext);

  const [ratings, setRatings] = useState({});
  const [addedItems, setAddedItems] = useState({});
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const timersRef = useRef({});

  const [filters, setFilters] = useState({
    searchQuery: '',
    category: 'all',
    maxPrice: 2000,
    brands: [],
  });

  useEffect(() => {
    const timersMap = timersRef.current;
    return () => {
      Object.values(timersMap).forEach((timerId) => {
        if (timerId) clearTimeout(timerId);
      });
    };
  }, []);

  const handleResetFilters = () => {
    setFilters({
      searchQuery: '',
      category: 'all',
      maxPrice: 2000,
      brands: [],
    });
  };

  const categories = [
    { id: 1, name: 'العناية بالبشرة', icon: skin },
    { id: 2, name: 'العناية بالشعر', icon: hairlogo },
    { id: 3, name: 'المكياج', icon: mekup },
    { id: 4, name: 'العناية بالجسم', icon: bodycare },
    { id: 5, name: 'العناية الشخصية', icon: selfcare },
    { id: 6, name: 'الإكسسوارات', icon: accessories },
    { id: 7, name: 'العناية بالأطفال', icon: babycare },
    { id: 8, name: 'المستلزمات', icon: medical },
    { id: 9, name: 'المكملات', icon: supp },
  ];

  const filteredProducts = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : [];
    const rawQuery = String(filters?.searchQuery || '').slice(0, 120);
    const query = rawQuery.trim().toLowerCase();
    const safeCategory = String(filters?.category || 'all');
    const parsedMaxPrice = Number(filters?.maxPrice);
    const safeMaxPrice =
      Number.isFinite(parsedMaxPrice) && parsedMaxPrice >= 0
        ? Math.min(parsedMaxPrice, 1000000)
        : 2000;
    const safeBrands = Array.isArray(filters?.brands) ? filters.brands : [];

    const result = safeProducts.filter((product) => {
      if (!product || typeof product !== 'object') return false;

      const title = String(product.title || '').toLowerCase();
      if (query && !title.includes(query)) {
        return false;
      }

      if (safeCategory !== 'all' && String(product.category || '') !== safeCategory) {
        return false;
      }

      const price = Number(product.price);
      if (Number.isFinite(price) && price > safeMaxPrice) {
        return false;
      }

      if (safeBrands.length > 0 && !safeBrands.includes(product.brand)) {
        return false;
      }

      return true;
    });

    if (query) {
      result.sort((a, b) => {
        const titleA = String(a?.title || '').toLowerCase();
        const titleB = String(b?.title || '').toLowerCase();

        const startsA = titleA.startsWith(query);
        const startsB = titleB.startsWith(query);

        if (startsA && !startsB) return -1;
        if (!startsA && startsB) return 1;
        return 0;
      });
    }

    return result;
  }, [products, filters]);

  const handleRate = (productId, newRating) => {
    const safeRating = Math.max(0, Math.min(5, Number(newRating) || 0));
    setRatings((prev) => ({
      ...prev,
      [productId]: safeRating,
    }));
  };

  const handleAddToCart = (product) => {
    if (!product || product.id === undefined || product.id === null) return;
    const productId = product.id;

    setAddedItems((prev) => ({ ...prev, [productId]: true }));

    if (timersRef.current[productId]) {
      clearTimeout(timersRef.current[productId]);
    }

    timersRef.current[productId] = setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [productId]: false }));
      delete timersRef.current[productId];
    }, 2000);
  };

  if (loading) {
    return <ProductsSkeleton />;
  }

  return (
    <div className="px-4 py-8 bg-gradient-to-b from-brand-light to-brand-500" dir="rtl">
      <div className="max-w-7xl mx-auto">
        <CategorySection categories={categories} />

        <MobileFilterBar
          productCount={filteredProducts.length}
          onOpenDrawer={() => setIsDrawerOpen(true)}
        />

        <FilterDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          filters={filters}
          setFilters={setFilters}
          onReset={handleResetFilters}
        />

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="hidden xl:w-80 shrink-0 lg:block sticky top-6">
            <FilterSidebar
              filters={filters}
              setFilters={setFilters}
              onReset={handleResetFilters}
            />
          </div>

          <div className="flex-1 w-full">
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  لا توجد منتجات تطابق الفلاتر
                </h3>
                <p className="text-xs text-gray-500">
                  جرب تغيير خيارات البحث أو إزالة بعض الفلاتر لعرض نتائج أكثر.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {filteredProducts.map((product, index) => (
                  <ProductCard
                    key={product.id ?? `product-${index}`}
                    product={product}
                    rating={ratings[product.id]}
                    isAdded={Boolean(addedItems[product.id])}
                    onRate={handleRate}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ALLProudcts;