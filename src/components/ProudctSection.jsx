import React, { useState, useContext, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

import { ProductsContext } from '../context/ProductContext';

function getSafeImageUrl(rawUrl, fallback = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.href;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

const ProductsSection = () => {
  const { products, loading } = useContext(ProductsContext);

  const [ratings, setRatings] = useState({});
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

  const handleRate = (productId, newRating) => {
    if (productId === undefined || productId === null) return;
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

  const safeProducts = Array.isArray(products) ? products : [];

  if (loading) {
    return (
      <div className="px-2 sm:px-4 py-8 bg-gradient-to-b from-[#CFECF3] to-[#659287]" dir="rtl">
        <h2 className="text-2xl py-6 sm:py-8 text-center font-bold text-gray-800 mb-6 sm:mb-8">
          منتجات التجميل والعناية
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 max-w-7xl mx-auto">
          {[...Array(6)].map((_, index) => (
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
    );
  }

  return (
    <section className="py-2 sm:py-4 px-2 sm:px-4 md:px-8 mx-auto bg-gradient-to-b from-[#CFECF3] to-[#659287]">
      <div className="bg-white/30 p-3 sm:p-6 md:p-10 rounded-2xl shadow-md max-w-7xl mx-auto">
        <h2 className="text-2xl py-6 sm:py-8 text-center font-bold text-gray-800 mb-6 sm:mb-8">
          منتجات التجميل والعناية
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 max-h-[1408px] sm:max-h-[1350px] sm:max-h-[1570px] lg:max-h-[1020px] pb-6 overflow-hidden transition-all duration-500">
          {safeProducts.map((product, index) => {
            if (!product || typeof product !== 'object') return null;

            const productId = product.id;
            const safeIdParam = encodeURIComponent(String(productId ?? index));
            const rawRating =
              ratings[productId] !== undefined
                ? ratings[productId]
                : Math.round(Number(product.rating) || 0);
            const currentRating = Math.max(0, Math.min(5, Number(rawRating) || 0));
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
                <Link
                  to={`/product/${safeIdParam}`}
                  title="details"
                  className="overflow-hidden relative bg-gray-50 h-56 sm:h-52"
                >
                  {safeThumbnail && (
                    <img
                      src={safeThumbnail}
                      alt={safeTitle}
                      className="w-full h-full object-cover group-hover:scale-105 group-active:scale-105 transition-transform duration-500"
                    />
                  )}
                </Link>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <Link to={`/product/${safeIdParam}`} title="details" className="flex-1">
                    <h3 className="font-bold text-gray-800 text-lg sm:text-xl mb-1.5">{safeTitle}</h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-4">{safeDescription}</p>
                  </Link>

                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-emerald-700 text-lg sm:text-xl">
                      {safePrice.toFixed(2)} $
                    </span>
                  </div>
                </div>

                <div className="px-4 sm:px-5 pb-3 flex items-center justify-center gap-1.5 dir-ltr">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRate(productId, star)}
                      className="focus:outline-none transition-transform hover:scale-125 active:scale-125 duration-150 cursor-pointer"
                    >
                      <i
                        className={`fa-star ${
                          star <= currentRating
                            ? 'fa-solid text-amber-400'
                            : 'fa-regular text-gray-300'
                        } text-lg sm:text-xl`}
                      />
                    </button>
                  ))}
                </div>

                <div className="p-4 sm:p-5 pt-0">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    className={`w-full text-white py-3 rounded-xl font-medium transition-colors flex items-center justify-center cursor-pointer gap-2 ${
                      isAdded
                        ? 'bg-green-600 hover:bg-green-700 active:bg-green-700'
                        : 'bg-pink-600 hover:bg-pink-700 active:bg-pink-700'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <span>تمت الإضافة بنجاح</span>
                        <i className="fa-solid fa-check" style={{ color: 'rgb(255, 255, 255)' }} />
                      </>
                    ) : (
                      <>
                        <span>تسوق الآن</span>
                        <i
                          className="fa-solid fa-cart-shopping"
                          style={{ color: 'rgb(255, 255, 255)' }}
                        />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-20 sm:mt-24 md:py-4 lg:py-8 text-center">
          <Link
            to="/all-products"
            className="inline-block bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-800 text-white font-semibold px-8 py-3 rounded-xl transition-all duration-300 shadow-md"
          >
            <i className="fa-solid fa-arrow-left mr-2" />
            <span>عرض الكل</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;