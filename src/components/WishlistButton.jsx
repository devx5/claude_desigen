import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/wishlistContextValue';

/**
 * Heart button for any product card. `item` uses the cart item shape (cartItemFromProduct).
 * Cards are clickable/links, so the click is stopped here and never opens the product.
 *
 * variant="overlay": round white button on top of the product image (cards)
 * variant="square": icon-only bordered square next to "add to cart" (product page)
 */
export default function WishlistButton({ item, variant = 'overlay', className = '' }) {
  const { has, toggle } = useWishlist();
  const [burst, setBurst] = useState(0);
  const saved = has(item.key);

  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!saved) setBurst((n) => n + 1); // play the pop only when adding
    toggle(item);
  };

  const label = saved ? `إزالة ${item.title} من المفضلة` : `إضافة ${item.title} إلى المفضلة`;

  if (variant === 'square') {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        aria-label={label}
        title={saved ? 'في المفضلة' : 'أضف إلى المفضلة'}
        className={`w-12 h-12 rounded-xl border flex items-center justify-center transition cursor-pointer active:scale-95 ${
          saved ? 'text-accent-600 border-accent-200 bg-accent-50' : 'border-gray-200 text-gray-600 hover:text-accent-600 hover:border-accent-200'
        } ${className}`}
      >
        <Heart key={burst} className={`w-5 h-5 ${saved ? 'fill-accent-600 animate-heart-pop' : ''}`} aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      title={saved ? 'في المفضلة' : 'أضف إلى المفضلة'}
      className={`absolute top-3 left-3 z-10 w-9 h-9 rounded-full flex items-center justify-center shadow-md backdrop-blur transition-all duration-200 hover:scale-110 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 ${
        saved ? 'bg-white text-accent-600' : 'bg-white/90 text-gray-500 hover:text-accent-600'
      } ${className}`}
    >
      <Heart key={burst} className={`w-[18px] h-[18px] ${saved ? 'fill-accent-600 animate-heart-pop' : ''}`} aria-hidden="true" />
    </button>
  );
}
