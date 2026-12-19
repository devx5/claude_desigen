import { useState, useEffect, useRef } from 'react';
import { Star, ShoppingCart, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import WishlistButton from '../WishlistButton';
import { formatPrice } from '../../lib/format';
import { cartItemFromProduct } from '../../context/cartContextValue';
import { useMyRating } from '../../hooks/useMyRating';

// showDiscount: old price and % badge, used on the offers page (prices come from the backend)
export default function ProductCard({ product, isAdded, onAddToCart, showDiscount = false }) {
  const cardRef = useRef(null);
  const [hoverRating, setHoverRating] = useState(0);
  const { myRating, rate } = useMyRating(product.id);
  const [savedFlash, setSavedFlash] = useState(false);
  const flashTimer = useRef(null);
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isActiveExpanded, setIsActiveExpanded] = useState(false);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const activeRating = hoverRating || myRating || 0;
  // The product's average comes from the server (dummyjson now); her click never changes it here
  const average = Math.round((Number(product.rating) || 0) * 10) / 10;

  const handleRate = async (star) => {
    if (await rate(star)) {
      setSavedFlash(true);
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setSavedFlash(false), 2000);
    }
  };

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width - 0.5;
    const ry = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseTilt({ x: -(ry * 9), y: rx * 9 });
  };

  const handleMouseLeave = () => {
    setMouseTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const renderCardBody = (expanded = false) => (
    <div
      className={`bg-white/90 rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col justify-between transition-all duration-300 ${
        expanded ? 'w-full h-full shadow-2xl' : 'hover:shadow-xl active:shadow-md'
      }`}
    >
      <div>
        <div className="relative">
        <WishlistButton item={cartItemFromProduct(product)} />
        <Link
          to={`/product/${product.id}`}
          title="details"
          onClick={(e) => e.stopPropagation()}
          className="overflow-hidden relative block w-full"
        >
          <img loading="lazy" decoding="async"
            src={product.thumbnail}
            alt={product.title}
            className={`w-full object-cover bg-gray-100 transition-transform duration-500 ${
              expanded ? 'h-48 sm:h-64' : 'h-48 hover:scale-105 active:scale-95'
            }`}
            style={expanded ? undefined : { width: '100%', height: '200px', objectFit: 'cover' }}
          />
        </Link>
        </div>

        <Link
          to={`/product/${product.id}`}
          title="details"
          onClick={(e) => e.stopPropagation()}
          className="p-4 text-left block w-full"
        >
          <h3 className={`font-bold text-gray-800 mb-1 ${expanded ? 'text-xl sm:text-2xl' : 'text-base truncate'}`}>
            {product.title}
          </h3>
          <p className={`text-pink-600 font-semibold ${expanded ? 'text-lg sm:text-xl mb-2' : 'mb-3'}`}>
            {formatPrice(product.price)}
            {showDiscount && product.onSale && (
              <>
                <span className="text-gray-400 text-xs line-through font-normal mr-2">{formatPrice(product.oldPrice)}</span>
                <span className="mr-2 text-[11px] font-bold text-white bg-rose-600 rounded-full px-2 py-0.5">{product.discountPercent}%-</span>
              </>
            )}
          </p>
        </Link>
      </div>

      <div className="p-4 pt-0 border-t border-gray-100 mt-2 flex flex-col gap-3">
        {/* عرض التقييم الحالي */}
        <div className="flex items-center justify-between text-sm text-gray-600 pt-2">
          {/* After she clicks the stars, this label confirms it was saved, without moving the card */}
          <span role="status" className={savedFlash ? 'font-semibold text-emerald-600' : undefined}>
            {savedFlash ? 'اتحفظ تقييمك ✓' : 'التقييم الحالي:'}
          </span>
          <span className="font-bold text-amber-500 flex items-center gap-1">
            {average || '—'} <Star className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden="true" />
          </span>
        </div>

        {/* تفاعلية النجوم لتغيير التقييم */}
        <div
          className="flex justify-center gap-1"
          role="group"
          aria-label={myRating ? `تقييمك ${myRating} من 5` : 'قيّمي المنتج'}
          onClick={(e) => e.stopPropagation()}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={(e) => {
                e.stopPropagation();
                handleRate(star);
              }}
              aria-label={`تقييم ${star} من 5`}
              aria-pressed={star === myRating}
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded transition-transform hover:scale-125 active:scale-90"
            >
              <Star
                className={`w-6 h-6 transition-colors duration-200 cursor-pointer ${
                  star <= activeRating
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>

        {/* زر أضف إلى السلة */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
          className={`w-full mt-2 font-medium py-2.5 cursor-pointer px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-sm active:scale-95 ${
            isAdded
              ? 'bg-green-600 hover:bg-green-700 active:bg-green-800 text-white scale-105 shadow-green-200'
              : 'bg-pink-600 hover:bg-pink-700 active:bg-pink-800 text-white shadow-pink-100 hover:shadow-md'
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-4 h-4 animate-bounce" />
              تمت الإضافة بنجاح!
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4 transition-transform group-hover:rotate-12 group-active:rotate-12" />
              أضف إلى السلة
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* طبقة بلور على كامل الشاشة عند تفعيل الكارت بالضغط */}
      <div
        onClick={() => setIsActiveExpanded(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isActiveExpanded
            ? 'pointer-events-auto backdrop-blur-md bg-slate-950/35 opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />

      {/* الكارت المكبّر في منتصف الشاشة (60vw x 60vh) */}
      <div
        onClick={() => setIsActiveExpanded(false)}
        className={`fixed inset-0 z-40 flex items-center justify-center p-[20vh] transition-opacity duration-300 ease-out ${
          isActiveExpanded ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {isActiveExpanded && (
          <div
            onClick={(e) => e.stopPropagation()}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setMouseTilt({ x: 0, y: 0 })}
            className="relative w-[60vw] h-[60vh] min-w-[300px] min-h-[320px] rounded-3xl overflow-y-auto shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              transform: `perspective(1000px) rotateX(${mouseTilt.x * 0.55}deg) rotateY(${mouseTilt.y * 0.55}deg) scale(1)`,
            }}
          >
            <button
              type="button"
              onClick={() => setIsActiveExpanded(false)}
              aria-label="إغلاق"
              className="absolute top-3 left-3 z-30 w-8 h-8 rounded-full bg-white/95 text-slate-900 hover:bg-white font-bold text-xs flex items-center justify-center shadow cursor-pointer"
            >
              ✕
            </button>
            {renderCardBody(true)}
          </div>
        )}
      </div>

      {/* الكارت في الشبكة مع حركة ميل ثلاثية الأبعاد عند الهوفر */}
      <div
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => setIsActiveExpanded(true)}
        className="cursor-pointer"
        style={{
          transform: isHovered
            ? `perspective(900px) rotateX(${mouseTilt.x}deg) rotateY(${mouseTilt.y}deg) translateY(-6px)`
            : 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)',
          transition: 'transform 350ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {renderCardBody(false)}
      </div>
    </>
  );
}