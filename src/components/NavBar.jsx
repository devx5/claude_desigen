import { useState, useEffect, useRef, useContext, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/img/logo.webp';
import { ProductsContext } from '../context/productsContextValue';
import { PAGED_CATALOG_READY, searchProducts } from '../services/products';
import { isCancelled } from '../lib/api';
import { useCart } from '../context/cartContextValue';
import { useWishlist } from '../context/wishlistContextValue';
import { useAuth } from '../context/authContextValue';
import { formatPrice } from '../lib/format';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { Menu, X, ChevronDown, ChevronLeft, Search, ShoppingCart, User, Heart } from 'lucide-react';

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSubmenuOpen, setIsMobileSubmenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);

  const lastScrollYRef = useRef(0);
  const mobileMenuRef = useRef(null);
  const mobileMenuBtnRef = useRef(null);
  const searchContainerRef = useRef(null);

  // --- حالات البحث الذكي ---
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const navigate = useNavigate();

  // جلب المنتجات من الكونتكست
  const { products } = useContext(ProductsContext);
  const { count: cartCount, subtotal: cartTotal } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user } = useAuth();
  const allProducts = useMemo(() => (Array.isArray(products) ? products : []), [products]);

  // slug = categories.slug in the backend, so /all-products?category=... filters correctly
  const categories = [
    { name: 'العناية بالشعر', slug: 'haircare' },
    { name: 'العناية بالبشرة', slug: 'skincare' },
    { name: 'العناية بالجسم', slug: 'bodycare' },
    { name: 'العناية الشخصية', slug: 'personal-care' },
    { name: 'المكياج والاكسسوارات', slug: 'makeup' },
    { name: 'العناية بالأطفال', slug: 'baby-care' },
    { name: 'المستلزمات والمكملات', slug: 'supplements' },
  ];

  // Search as you type. Nothing is searched until typing stops for 350 ms, and the server
  // version (services/products searchProducts) caches answers and cancels the old request,
  // so thousands of visitors typing don't turn into thousands of requests per second.
  const SEARCH_LIMIT = 8;
  const typedTerm = searchTerm.trim();
  const debouncedTerm = useDebouncedValue(typedTerm, 350);

  // All products already in the browser (until the paged catalog is on): filter here, no request
  const localResults = useMemo(() => {
    if (PAGED_CATALOG_READY || !debouncedTerm) return [];
    const query = debouncedTerm.toLowerCase();
    const titleOf = (p) => String(p?.title || p?.name || '').toLowerCase();
    return allProducts
      .filter((p) => titleOf(p).includes(query))
      .sort((a, b) => Number(titleOf(b).startsWith(query)) - Number(titleOf(a).startsWith(query)));
  }, [debouncedTerm, allProducts]);

  // Paged catalog: ask the server, from 2 letters
  const [remote, setRemote] = useState({ q: '', items: [] });
  useEffect(() => {
    if (!PAGED_CATALOG_READY || debouncedTerm.length < 2) return undefined;
    const controller = new AbortController();
    searchProducts(debouncedTerm, { signal: controller.signal, limit: SEARCH_LIMIT })
      .then((items) => setRemote({ q: debouncedTerm, items }))
      .catch((err) => {
        if (!isCancelled(err)) setRemote({ q: debouncedTerm, items: [] });
      });
    return () => controller.abort();
  }, [debouncedTerm]);

  const allResults = PAGED_CATALOG_READY ? (remote.q === debouncedTerm ? remote.items : []) : localResults;
  const searchResults = allResults.slice(0, SEARCH_LIMIT);
  // Show the list only once it answers what is typed now (no flash of old results)
  const searchReady =
    typedTerm !== '' &&
    debouncedTerm === typedTerm &&
    (!PAGED_CATALOG_READY || (typedTerm.length >= 2 && remote.q === typedTerm));
  const showResults = isSearchOpen && searchReady;
  const moreResults = !PAGED_CATALOG_READY ? allResults.length > SEARCH_LIMIT : searchResults.length === SEARCH_LIMIT;

  const openAllResults = () => {
    if (!typedTerm) return;
    setIsSearchOpen(false);
    setIsMobileSearchOpen(false);
    navigate(`/all-products?q=${encodeURIComponent(typedTerm.slice(0, 100))}`);
  };

  // إغلاق قوائم البحث عند الضغط خارج حاوية البحث
  useEffect(() => {
    if (!isSearchOpen && !isMobileSearchOpen) return;

    function handleClickOutsideSearch(event) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setIsSearchOpen(false);
        setIsMobileSearchOpen(false);
      }
    }

    document.addEventListener('click', handleClickOutsideSearch);
    return () => {
      document.removeEventListener('click', handleClickOutsideSearch);
    };
  }, [isSearchOpen, isMobileSearchOpen]);

  // إغلاق قائمة الموبايل عند الضغط خارجها
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    function handleClickOutsideMenu(event) {
      const clickedInsideMenu =
        mobileMenuRef.current && mobileMenuRef.current.contains(event.target);
      const clickedMenuButton =
        mobileMenuBtnRef.current && mobileMenuBtnRef.current.contains(event.target);

      if (!clickedInsideMenu && !clickedMenuButton) {
        setIsMobileMenuOpen(false);
      }
    }

    document.addEventListener('click', handleClickOutsideMenu);
    return () => {
      document.removeEventListener('click', handleClickOutsideMenu);
    };
  }, [isMobileMenuOpen]);

  // إظهار وإخفاء الهيدر المثبت مع التمرير
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const controlNavbar = () => {
      if (isMobileMenuOpen || isMobileSearchOpen) {
        setShowNavbar(true);
        lastScrollYRef.current = window.scrollY;
        return;
      }

      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 50);

      if (currentScrollY < 50) {
        setShowNavbar(true);
      } else if (currentScrollY < lastScrollYRef.current) {
        setShowNavbar(true);
      } else if (currentScrollY > lastScrollYRef.current) {
        setShowNavbar(false);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', controlNavbar, { passive: true });
    return () => {
      window.removeEventListener('scroll', controlNavbar);
    };
  }, [isMobileMenuOpen, isMobileSearchOpen]);

  const navLinkClass =
    'relative py-1 hover:text-accent-600 transition-colors duration-300 after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-accent-600 after:scale-x-0 after:origin-right after:transition-transform after:duration-500 hover:after:scale-x-100 hover:after:origin-left';

  return (
    <div
      lang="ar"
      dir="rtl"
      className={`bg-gradient-to-b from-brand-500 to-brand-light w-full sticky top-0 z-[999] transition-all duration-500 ease-in-out ${
        showNavbar ? 'translate-y-0 opacity-100' : '-translate-y-[120%] opacity-0'
      } ${isScrolled ? 'shadow-[0_10px_40px_rgba(0,0,0,0.08)]' : ''}`}
    >
      {/* Main Navbar */}
      <header className="bg-transparent relative z-[999]">
        <div className="w-full px-0 lg:px-8">
          <div className="w-full flex items-center justify-between h-20 px-1">
            {/* Mobile Menu Button */}
            <div className="flex items-center xl:hidden">
              <button
                ref={mobileMenuBtnRef}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMobileMenuOpen((prev) => !prev);
                }}
                aria-label={isMobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
                aria-expanded={isMobileMenuOpen}
                className="text-gray-800 hover:text-accent-600 p-2 transition-colors duration-300"
              >
                {isMobileMenuOpen ? <X aria-hidden="true" className="w-6 h-6" /> : <Menu aria-hidden="true" className="w-6 h-6" />}
              </button>
            </div>

            {/* Logo */}
            <div className="flex items-center">
              <Link
                to="/"
                className="text-2xl font-bold tracking-tight text-brand-800 flex items-center gap-1"
              >
                <span className="text-gray-800 mt-1">Store</span>
                <img src={logo} className="h-15 w-13 rounded-md" alt="Mekkah Logo" />
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center space-x-6 space-x-reverse text-sm font-semibold text-gray-800">
              <Link to="/" className={navLinkClass}>
                الرئيسية
              </Link>
              <Link to="/companies" className={navLinkClass}>
                قائمة الشركات
              </Link>
              <Link to="/all-products" className={navLinkClass}>
                كل المنتجات
              </Link>

              {/* قائمة الأقسام بحركة الدوران المنظوري 3D */}
              <div className="relative group cursor-pointer py-2">
                <div className="flex items-center gap-1 hover:text-accent-600 transition-colors duration-300">
                  <span>الأقسام</span>
                  <ChevronDown aria-hidden="true" className="w-4 h-4 transition-transform duration-300 group-hover:rotate-180" />
                </div>

                <div className="absolute top-full right-0 w-56 bg-white shadow-[0_10px_60px_rgba(0,0,0,0.08)] rounded-b-xl py-2 border border-gray-100 z-[999] opacity-0 invisible translate-y-1 [perspective:500px] [transform:rotateX(-20deg)] origin-top transition-all duration-300 ease-linear group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:[transform:rotateX(0deg)]">
                  {categories.map((category) => (
                    <Link
                      key={category.slug}
                      to={`/all-products?category=${category.slug}`}
                      className="flex items-center justify-between px-4 py-2.5 text-sm text-gray-700 hover:bg-accent-50/70 hover:text-accent-600 hover:pr-5 transition-all duration-200 border-b last:border-b-0 border-gray-100/80"
                    >
                      <span>{category.name}</span>
                      <ChevronLeft aria-hidden="true" className="w-3.5 h-3.5 opacity-60" />
                    </Link>
                  ))}
                </div>
              </div>

              <Link to="/about" className={navLinkClass}>
                من نحن
              </Link>
              <Link to="/returnpolicy" className={navLinkClass}>
                سياسة الاستبدال والاسترجاع
              </Link>
              <Link to="/contact" className={`${navLinkClass} mr-3`}>
                اتصل بنا
              </Link>
            </nav>

            {/* Search Bar (Desktop) */}
            <div
              className="hidden md:flex items-center flex-1 max-w-xs mx-6 relative"
              ref={searchContainerRef}
            >
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="البحث عن المنتجات"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && openAllResults()}
                  onFocus={() => searchTerm.trim() && setIsSearchOpen(true)}
                  className="w-full bg-white/20 backdrop-blur-sm text-sm text-gray-800 rounded-full py-2 pr-4 pl-10 focus:outline-none focus:ring-2 focus:ring-accent-300 border border-white/50 transition"
                />
                <button
                  type="button"
                  onClick={openAllResults}
                  aria-label="بحث"
                  className="absolute left-3 top-2 text-accent-600 hover:text-accent-800 transition"
                >
                  <Search aria-hidden="true" className="w-4 h-4" />
                </button>
              </div>

              {/* القائمة المنسدلة للديسكتوب */}
              {showResults && (
                <div className="absolute top-full right-0 left-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-[999] max-h-80 overflow-y-auto transition-all duration-300">
                  {searchResults.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                      {searchResults.map((product) => (
                        <div
                          key={product.id}
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchTerm('');
                            navigate(`/product/${product.id}`);
                          }}
                          className="flex items-center gap-3 p-2.5 hover:bg-accent-50 cursor-pointer transition"
                        >
                          <img
                            src={product.thumbnail || product.image}
                            alt={product.title || product.name}
                            className="w-10 h-10 object-cover rounded-lg border"
                          />
                          <div className="flex-1 text-right">
                            <h4 className="text-xs font-bold text-gray-800 line-clamp-1">
                              {product.title || product.name}
                            </h4>
                            <span className="text-xs font-extrabold text-accent-600">
                              {formatPrice(product.price)}
                            </span>
                          </div>
                        </div>
                      ))}
                      {moreResults && (
                        <button type="button" onClick={openAllResults} className="w-full p-2.5 text-xs font-bold text-accent-700 hover:bg-accent-50 cursor-pointer">
                          عرض كل النتائج «{typedTerm}»
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-gray-500">
                      <p className="text-xs font-bold text-gray-600">لا يوجد نتائج</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Action Icons */}
            <div className="flex items-center space-x-1 space-x-reverse">
              <Link
                to="/wishlist"
                aria-label={`المفضلة: ${wishlistCount} منتج`}
                title="المفضلة"
                className="relative text-gray-800 hover:text-accent-600 p-2 flex items-center justify-center rounded-full hover:bg-white/60 transition duration-300"
              >
                <Heart aria-hidden="true" className={`w-5 h-5 ${wishlistCount > 0 ? 'fill-accent-600 text-accent-600' : ''}`} />
                {wishlistCount > 0 && (
                  <span
                    key={wishlistCount}
                    className="absolute top-0.5 right-0.5 bg-accent-600 text-white text-[9px] min-w-4 h-4 px-0.5 rounded-full flex items-center justify-center font-bold animate-cart-pop"
                  >
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </span>
                )}
              </Link>

              <Link
                to="/cart"
                aria-label={`سلة التسوق: ${cartCount} منتج`}
                className="flex items-center gap-1 bg-white/20 backdrop-blur-sm border border-white/50 rounded-md px-2.5 py-1.5 cursor-pointer hover:bg-white transition duration-300"
              >
                <span className="text-xs font-semibold text-gray-800 tabular-nums" dir="ltr">
                  EGP {cartTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <div className="relative bg-accent-600 text-white rounded p-1">
                  <ShoppingCart aria-hidden="true" className="w-4 h-4" />
                  {cartCount > 0 && (
                    <span
                      key={cartCount}
                      className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] min-w-4 h-4 px-0.5 rounded-full flex items-center justify-center font-bold animate-cart-pop"
                    >
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </div>
              </Link>

              <Link
                to="/account"
                aria-label={user ? `حسابي: ${user.name || ''}` : 'حسابي'}
                title={user ? user.name : 'حسابي'}
                className="sm:flex text-gray-800 hover:text-accent-600 p-2 items-center justify-center rounded-full hover:bg-white/60 transition duration-300"
              >
                <User aria-hidden="true" className="w-5 h-5" />
              </Link>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMobileSearchOpen((prev) => !prev);
                }}
                aria-label="البحث"
                className="xl:hidden text-gray-800 hover:text-accent-600 p-2 transition"
              >
                <Search aria-hidden="true" className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Search Bar Expanded */}
        {isMobileSearchOpen && (
          <div
            className="md:hidden px-4 pb-3 bg-white/95 backdrop-blur-md shadow-md border-t border-gray-100 relative z-[999]"
            ref={searchContainerRef}
          >
            <div className="relative w-full" style={{ marginTop: '9px' }}>
              <input
                type="text"
                placeholder="البحث عن المنتجات"
                value={searchTerm}
                onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsSearchOpen(true);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && openAllResults()}
                className="w-full bg-gray-100 text-base text-gray-800 rounded-full py-2 pr-4 pl-10 focus:outline-none focus:ring-2 focus:ring-accent-300"
              />
              <button
                type="button"
                onClick={openAllResults}
                aria-label="بحث"
                  className="absolute left-3 top-1.5 text-accent-600"
              >
                <Search aria-hidden="true" className="w-4 h-4" />
              </button>
            </div>

            {showResults && (
              <div className="absolute right-4 left-4 mt-1 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-[999] max-h-60 overflow-y-auto">
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {searchResults.map((product) => (
                      <div
                        key={product.id}
                        onClick={() => {
                          setIsSearchOpen(false);
                          setIsMobileSearchOpen(false);
                          setSearchTerm('');
                          navigate(`/product/${product.id}`);
                        }}
                        className="flex items-center gap-3 p-2.5 hover:bg-accent-50 cursor-pointer"
                      >
                        <img
                          src={product.thumbnail || product.image}
                          alt={product.title || product.name}
                          className="w-9 h-9 object-cover rounded-lg border"
                        />
                        <div className="flex-1 text-right">
                          <h4 className="text-xs font-bold text-gray-800 line-clamp-1">
                            {product.title || product.name}
                          </h4>
                          <span className="text-xs font-extrabold text-accent-600">
                            {formatPrice(product.price)}
                          </span>
                        </div>
                      </div>
                    ))}
                    {moreResults && (
                      <button type="button" onClick={openAllResults} className="w-full p-2.5 text-xs font-bold text-accent-700 hover:bg-accent-50 cursor-pointer">
                        عرض كل النتائج «{typedTerm}»
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-4 text-center text-gray-500">
                    <p className="text-xs font-bold text-gray-600">لا يوجد نتائج</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Mobile Menu Drawer / Dropdown */}
        {isMobileMenuOpen && (
          <div
            ref={mobileMenuRef}
            onClick={(e) => e.stopPropagation()}
            className="xl:hidden bg-white border-t border-gray-200 px-4 pt-2 pb-4 space-y-2 shadow-lg"
          >
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-accent-600 hover:bg-gray-50 transition"
            >
              الرئيسية
            </Link>
            <Link
              to="/companies"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-accent-600 hover:bg-gray-50 transition"
            >
              قائمة الشركات
            </Link>
            <Link
              to="/all-products"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-accent-600 hover:bg-gray-50 transition"
            >
              كل المنتجات
            </Link>
            <Link
              to="/about"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-accent-600 hover:bg-gray-50 transition"
            >
              من نحن
            </Link>

            <div className="relative group cursor-pointer px-3 py-2 rounded-md hover:bg-gray-50">
              <div
                onClick={() => setIsMobileSubmenuOpen((prev) => !prev)}
                className="flex items-center justify-between text-base font-medium text-gray-700 hover:text-accent-600 transition"
              >
                <span>الأقسام</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`w-4 h-4 transition-transform duration-200 ${isMobileSubmenuOpen ? 'rotate-180' : ''}`}
                />
              </div>

              {/* القائمة المنسدلة */}
              <div
                className={`${
                  isMobileSubmenuOpen ? 'block' : 'hidden'
                } group-hover:block mt-2 mr-3 pr-3 border-r-2 border-accent-100 bg-white rounded-md py-1 space-y-1`}
              >
                {categories.map((category) => (
                  <Link
                    key={category.slug}
                    to={`/all-products?category=${category.slug}`}
                    onClick={() => {
                      setIsMobileSubmenuOpen(false);
                      setIsMobileMenuOpen(false);
                    }}
                    className="block px-3 py-1.5 rounded-md text-sm text-gray-700 hover:bg-gray-50 hover:text-accent-600 transition"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/returnpolicy"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-accent-600 hover:bg-gray-50 transition"
            >
              سياسة الاستبدال والاسترجاع
            </Link>
            <Link
              to="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:text-accent-600 hover:bg-gray-50 transition"
            >
              اتصل بنا
            </Link>
          </div>
        )}
      </header>
    </div>
  );
}