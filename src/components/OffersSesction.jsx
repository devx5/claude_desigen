import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { useOffers } from '../hooks/useOffers'
import { useInView } from '../hooks/useInView'
import { useCart, cartItemFromProduct } from '../context/cartContextValue'
import { formatPrice } from '../lib/format'
import { getSafeImageUrl } from '../lib/safeImageUrl'
import { categoryName } from '../lib/catalog'

const HOME_OFFERS_LIMIT = 3

// Home "offers" section. The products, their old and new prices and the discount all come from
// the backend (staff set compare_at_price); nothing here is typed by hand or worked out in the browser.
function OffersSection() {
  const [sectionRef, inView] = useInView()
  const { items, loading } = useOffers(HOME_OFFERS_LIMIT, inView)
  const { addItem } = useCart()
  const [added, setAdded] = useState({})
  const timers = useRef({})

  useEffect(() => {
    const map = timers.current
    return () => Object.values(map).forEach(clearTimeout)
  }, [])

  const handleAdd = (product) => {
    addItem(cartItemFromProduct(product))
    setAdded((prev) => ({ ...prev, [product.id]: true }))
    clearTimeout(timers.current[product.id])
    timers.current[product.id] = setTimeout(() => setAdded((prev) => ({ ...prev, [product.id]: false })), 2000)
  }

  // No offers right now: the section stays out of the page
  if (!loading && items.length === 0) return <div ref={sectionRef} aria-hidden="true" />

  return (
    // light -> 500 -> light so it joins the sections above and below without a line
    <section ref={sectionRef} className="py-12 bg-gradient-to-b from-brand-light via-brand-500 to-brand-light" aria-labelledby="offers-title">
      <div className="container  mx-auto px-4 sm:px-10 bg-white/30 py-10 rounded-2xl shadow-lg">

        <div className="max-w-7xl ml-auto flex flex-col md:flex-row justify-between  mb-8 gap-4 pb-6 ">
          <Link
            to="/offers"
            className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 active:text-pink-700 font-semibold text-sm transition-colors group order-3 md:order-1"
          >
            <span className="group-hover:-translate-x-1 group-active:-translate-x-1 transition-transform " aria-hidden="true">←</span>
            <span>عرض كل الخصومات والعروض</span>
          </Link>

          <div className="order-1 md:order-3 text-right">
            <h2 id="offers-title" className="text-2xl md:text-3xl font-bold text-gray-800 " style={{ marginBottom: '0.5rem', marginLeft:"auto" }}>
              ⚡ عروض وتخفيضات حصريّة
            </h2>
            <p className="text-gray-500 text-sm">أقوى العروض لفترة محدودة جداً لا تفوتها</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: HOME_OFFERS_LIMIT }, (_, i) => (
                <div key={i} className="h-96 rounded-2xl bg-white/70 animate-pulse" aria-hidden="true" />
              ))
            : items.map((product) => {
                const isAdded = Boolean(added[product.id])
                const href = `/product/${encodeURIComponent(String(product.id))}`
                return (
                  <div
                    key={product.id}
                    className="bg-white/90 rounded-2xl border border-pink-100 hover:border-pink-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group"
                  >
                    <Link to={href} className="relative bg-white h-56 overflow-hidden flex items-center justify-center">
                      <span className="absolute top-3 right-3 bg-rose-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md z-10 animate-pulse">
                        {product.discountPercent}% خصم
                      </span>
                      <img loading="lazy" decoding="async"
                        src={getSafeImageUrl(product.thumbnail, '')}
                        alt={product.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>

                    <div className="p-5 flex flex-col flex-grow">
                      {product.categorySlug && (
                        <span className="text-xs text-pink-600 font-medium mb-1">{categoryName(product.categorySlug)}</span>
                      )}
                      <Link to={href}>
                        <h3 className="font-bold text-gray-800 text-base line-clamp-1 group-hover:text-pink-600 transition-colors">
                          {product.title}
                        </h3>
                      </Link>

                      <div className="mt-auto pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-pink-600 font-bold text-lg">{formatPrice(product.price)}</span>
                          <span className="text-gray-400 text-xs line-through mr-2">{formatPrice(product.oldPrice)}</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdd(product)}
                          className={`${isAdded ? 'bg-emerald-600' : 'bg-pink-600 hover:bg-pink-700 active:bg-pink-700'} text-white px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors duration-300 flex items-center gap-1.5 cursor-pointer`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-4 h-4" aria-hidden="true" />
                              <span>اتضاف</span>
                            </>
                          ) : (
                            <>
                              <span>احصل على العرض</span>
                              <span aria-hidden="true">🛒</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
        </div>

      </div>
    </section>
  )
}

export default OffersSection
