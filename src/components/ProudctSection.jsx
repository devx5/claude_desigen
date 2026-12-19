import { useState, useContext, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

import { Star, ShoppingCart, Check, ArrowLeft } from 'lucide-react';
import { ProductsContext } from '../context/productsContextValue';
import { useCart, cartItemFromProduct } from '../context/cartContextValue';
import SectionHeading from './ui/SectionHeading';
import WishlistButton from './WishlistButton';
import { formatPrice } from '../lib/format';
import { getProductsPage, PAGED_CATALOG_READY } from '../services/products';
import { isCancelled } from '../lib/api';

// How many products the home page shows; the rest are on /all-products
const HOME_PRODUCTS_LIMIT = 8;
import { getSafeImageUrl } from '../lib/safeImageUrl';
import { useMyRating } from '../hooks/useMyRating';

// Her stars for one product: shows her saved rating (or the product average until she rates), and saves on click
function CardStars({ product }) {
  const { myRating, rate } = useMyRating(product.id);
  const shown = myRating || Math.max(0, Math.min(5, Math.round(Number(product.rating) || 0)));
  return (
    <div
      className="px-3 sm:px-5 pb-3 flex items-center justify-start gap-0.5"
      role="group"
      aria-label={myRating ? `تقييمك ${myRating} من 5` : `التقييم ${shown} من 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => rate(star)}
          aria-label={`تقييم ${star} من 5`}
          aria-pressed={star === myRating}
          className="p-0.5 transition-transform hover:scale-125 active:scale-125 duration-150 cursor-pointer"
        >
          <Star
            aria-hidden="true"
            className={`w-4 h-4 sm:w-5 sm:h-5 ${star <= shown ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
          />
        </button>
      ))}
    </div>
  );
}


const ProductsSection = () => {
  const { products: listProducts, loading: listLoading } = useContext(ProductsContext);
  // Paged catalog (off until the backend is ready): fetch only the products this section shows
  const [paged, setPaged] = useState({ items: [], loading: PAGED_CATALOG_READY });
  useEffect(() => {
    if (!PAGED_CATALOG_READY) return undefined;
    const controller = new AbortController();
    getProductsPage({ filters: {}, perPage: HOME_PRODUCTS_LIMIT, signal: controller.signal })
      .then((res) => setPaged({ items: res.items, loading: false }))
      .catch((err) => {
        if (!isCancelled(err)) setPaged({ items: [], loading: false });
      });
    return () => controller.abort();
  }, []);
  const products = PAGED_CATALOG_READY ? paged.items : listProducts;
  const loading = PAGED_CATALOG_READY ? paged.loading : listLoading;
  const { addItem } = useCart();

  const [addedItems, setAddedItems] = useState({});
  const timersRef = useRef({});

  useEffect(() => {
    const timersMap = timersRef.current;
    return () => {
      Object.values(timersMap).forEach((timerId) => {
        if (timerId) clearTimeout(timerId);
      });
    };
  }, []);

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

  const safeProducts = Array.isArray(products) ? products : [];

  if (loading) {
    return (
      <section className="section bg-gradient-to-b from-brand-light to-brand-500" aria-busy="true">
       <div className="container-page">
        <div className="panel">
        <SectionHeading title="منتجات التجميل والعناية" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className="bg-white/40 rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col justify-between p-4 sm:p-5"
            >
              <div>
                <div className="mb-4">
                  <Skeleton height={220} borderRadius={12} />
                </div>
                <div className="mb-3">
                  <Skeleton height={20} width="80%" style={{ marginBottom: '8px' }} />
                  <Skeleton height={16} width="35%" />
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <Skeleton height={14} width="30%" />
                  <Skeleton height={14} width="20%" />
                </div>
                <div className="flex justify-center gap-1 my-1">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton key={i} circle width={20} height={20} />
                  ))}
                </div>
                <Skeleton height={40} borderRadius={12} />
              </div>
            </div>
          ))}
        </div>
        </div>
       </div>
      </section>
    );
  }

  return (
    <section className="section bg-gradient-to-b from-brand-light to-brand-500">
     <div className="container-page">
      <div className="panel">
        <SectionHeading
          title="منتجات التجميل والعناية"
          subtitle="منتجات أصلية مختارة بعناية لكل احتياجاتك"
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {safeProducts.slice(0, HOME_PRODUCTS_LIMIT).map((product, index) => {
            if (!product || typeof product !== 'object') return null;

            const productId = product.id;
            const safeIdParam = encodeURIComponent(String(productId ?? index));
            const safeTitle = String(product.title || 'منتج');
            const safeDescription = String(product.description || '');
            const safePrice = Math.max(0, Number(product.price) || 0);
            const safeThumbnail = getSafeImageUrl(product.thumbnail, '');
            const isAdded = Boolean(addedItems[productId]);

            return (
              <div
                key={productId ?? `product-sec-${index}`}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md active:shadow-md transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="relative">
                <WishlistButton item={cartItemFromProduct(product)} />
                <Link
                  to={`/product/${safeIdParam}`}
                  title="details"
                  className="overflow-hidden relative bg-gray-50 aspect-square block"
                >
                  {safeThumbnail && (
                    <img
                      loading="lazy"
                      decoding="async"
                      width="300"
                      height="300"
                      src={safeThumbnail}
                      alt={safeTitle}
                      className="w-full h-full object-cover group-hover:scale-105 group-active:scale-105 transition-transform duration-500"
                    />
                  )}
                </Link>
                </div>

                <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                  <Link to={`/product/${safeIdParam}`} title="details" className="flex-1">
                    <h3 className="text-card-title line-clamp-2 mb-1">{safeTitle}</h3>
                    <p className="hidden sm:block text-sm text-muted line-clamp-2 mb-3">{safeDescription}</p>
                  </Link>

                  <div className="flex items-center justify-between mt-2">
                    <span className="font-extrabold text-pink-600 text-base sm:text-lg">
                      {formatPrice(safePrice)}
                    </span>
                  </div>
                </div>

                <CardStars product={product} />

                <div className="p-3 sm:p-5 pt-0">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    className={`btn w-full text-white text-sm sm:text-base ${
                      isAdded
                        ? 'bg-green-600 hover:bg-green-700 active:bg-green-700'
                        : 'bg-pink-600 hover:bg-pink-700 active:bg-pink-700'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <span>تمت الإضافة</span>
                        <Check aria-hidden="true" className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        <span>أضف للسلة</span>
                        <ShoppingCart aria-hidden="true" className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 md:mt-10 text-center">
          <Link to="/all-products" className="btn bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-800 text-white shadow-md">
            <span>عرض كل المنتجات</span>
            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
          </Link>
        </div>
      </div>
     </div>
    </section>
  );
};

export default ProductsSection;