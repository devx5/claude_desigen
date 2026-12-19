import { useContext, useState, useMemo, useRef, useEffect, useCallback } from 'react';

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
import ProductsToolbar from './ProductsToolbar.jsx';
import ProductCard from './ProductCard.jsx';
import ProductsSkeleton from './ProductsSkeleton.jsx';
import LoadMore from './LoadMore.jsx';

import { ProductsContext } from '../../context/productsContextValue';
import { useCart, cartItemFromProduct } from '../../context/cartContextValue';
import { useProductFilters } from '../../hooks/useProductFilters';
import { useProductsFeed } from '../../hooks/useProductsFeed';
import { PAGED_CATALOG_READY } from '../../services/products';
import { applyFilters, buildFacets, activeChips } from '../../lib/productFilters';
import { categoryName } from '../../lib/catalog';
import { track } from '../../lib/analytics';
import Seo from '../Seo';

import FilterSidebar from '../sideBar/FilterSidebar.jsx';
import FilterDrawer from '../sideBar/FilterDrawer.jsx';

import 'react-loading-skeleton/dist/skeleton.css';

// Category cards at the top: slug = categories.slug in the backend
const CATEGORY_CARDS = [
  { slug: 'skincare', icon: skin },
  { slug: 'haircare', icon: hairlogo },
  { slug: 'makeup', icon: mekup },
  { slug: 'bodycare', icon: bodycare },
  { slug: 'personal-care', icon: selfcare },
  { slug: 'accessories', icon: accessories },
  { slug: 'baby-care', icon: babycare },
  { slug: 'medical-supplies', icon: medical },
  { slug: 'supplements', icon: supp },
].map((c) => ({ ...c, id: c.slug, name: categoryName(c.slug) }));

const ALLProudcts = () => {
  const { products, loading } = useContext(ProductsContext);
  const { addItem } = useCart();
  const { filters, update, reset } = useProductFilters();
  // Paged catalog (off until the backend is ready): the server filters and sends one page at a time
  const feed = useProductsFeed(filters);

  const [addedItems, setAddedItems] = useState({});
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const timersRef = useRef({});
  const resultsRef = useRef(null);

  useEffect(() => {
    const timersMap = timersRef.current;
    return () => {
      Object.values(timersMap).forEach((timerId) => {
        if (timerId) clearTimeout(timerId);
      });
    };
  }, []);

  const safeProducts = useMemo(() => (Array.isArray(products) ? products : []), [products]);
  const filteredProducts = useMemo(
    () => (PAGED_CATALOG_READY ? feed.items : applyFilters(safeProducts, filters)),
    [feed.items, safeProducts, filters]
  );
  // Filter counts come from the server when it sends them; otherwise from the products loaded so far
  const facets = useMemo(
    () => (PAGED_CATALOG_READY ? feed.facets || buildFacets(feed.items, filters) : buildFacets(safeProducts, filters)),
    [feed.facets, feed.items, safeProducts, filters]
  );
  const resultCount = PAGED_CATALOG_READY ? feed.total : filteredProducts.length;
  const isLoading = PAGED_CATALOG_READY ? feed.loading && feed.items.length === 0 : loading;
  const chips = useMemo(() => activeChips(filters), [filters]);

  // After a filter change, bring the top of the results into view if the user had scrolled past it
  const filterKey = JSON.stringify({ ...filters, sort: '' });
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const el = resultsRef.current;
    if (el && el.getBoundingClientRect().top < 0) {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 100, behavior: 'smooth' });
    }
  }, [filterKey]);

  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  // Report a search once she stops typing (not on every letter)
  const searchTerm = filters.q?.trim() || '';
  useEffect(() => {
    if (searchTerm.length < 2) return undefined;
    const id = setTimeout(() => track('search', { search_term: searchTerm.slice(0, 100) }), 1000);
    return () => clearTimeout(id);
  }, [searchTerm]);

  const handleAddToCart = (product) => {
    if (!product || product.id === undefined || product.id === null) return;
    const productId = product.id;
    addItem(cartItemFromProduct(product));

    setAddedItems((prev) => ({ ...prev, [productId]: true }));

    if (timersRef.current[productId]) {
      clearTimeout(timersRef.current[productId]);
    }

    timersRef.current[productId] = setTimeout(() => {
      setAddedItems((prev) => ({ ...prev, [productId]: false }));
      delete timersRef.current[productId];
    }, 2000);
  };

  if (isLoading) {
    return <ProductsSkeleton />;
  }

  const panelProps = { filters, facets, update, reset, activeCount: chips.length };
  const pageTitle = filters.category ? categoryName(filters.category) : 'كل المنتجات';

  return (
    <div className="px-4 py-8 bg-gradient-to-b from-brand-light to-brand-500" dir="rtl">
      <Seo
        title={pageTitle}
        description={`تسوقي ${pageTitle} من مكه ستور: منتجات أصلية، أسعار مميزة، وتوصيل لكل المحافظات.`}
        path={filters.category ? `/all-products?category=${filters.category}` : '/all-products'}
      />

      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-4">
          {searchTerm ? <>نتائج البحث عن «{searchTerm}»</> : pageTitle}
        </h1>
        <CategorySection
          categories={CATEGORY_CARDS}
          activeSlug={filters.category}
          onSelect={(slug) => update({ category: filters.category === slug ? '' : slug })}
        />

        <FilterDrawer isOpen={isDrawerOpen} onClose={closeDrawer} resultCount={resultCount} {...panelProps} />

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Desktop sidebar: stays in place while the page scrolls (sticky under the navbar) and has its own scroll.
              overscroll-contain keeps the wheel on the sidebar from scrolling the page. It moves up with the
              page only when the products end (sticky stops at the end of this row). */}
          <div
            className="sidebar-scroll hidden xl:w-80 shrink-0 lg:block sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain rounded-2xl"
          >
            <FilterSidebar {...panelProps} />
          </div>

          <div className="flex-1 w-full" ref={resultsRef}>
            <ProductsToolbar
              resultCount={resultCount}
              totalCount={PAGED_CATALOG_READY ? feed.total : safeProducts.length}
              filters={filters}
              update={update}
              reset={reset}
              chips={chips}
              onOpenDrawer={() => setIsDrawerOpen(true)}
            />

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  لا توجد منتجات تطابق الفلاتر
                </h3>
                <p className="text-xs text-gray-500 mb-5">
                  جرب تغيير خيارات البحث أو إزالة بعض الفلاتر لعرض نتائج أكثر.
                </p>
                {chips.length > 0 && (
                  <button
                    type="button"
                    onClick={reset}
                    className="bg-pink-600 hover:bg-pink-700 text-white text-sm font-bold py-2.5 px-6 rounded-xl transition shadow-sm"
                  >
                    مسح كل الفلاتر
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {filteredProducts.map((product, index) => (
                  <ProductCard
                    key={product.id ?? `product-${index}`}
                    product={product}
                    isAdded={Boolean(addedItems[product.id])}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}

            {PAGED_CATALOG_READY && feed.hasMore && filteredProducts.length > 0 && (
              <LoadMore onLoadMore={feed.loadMore} loading={feed.loading} error={feed.error} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ALLProudcts;
