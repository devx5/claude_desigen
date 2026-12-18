import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Lightbulb, ShoppingCart, Check } from 'lucide-react';
import Seo from '../components/Seo';
import WishlistButton from '../components/WishlistButton';
import { getArticle, getArticles, isNotFound } from '../services/articles';
import { isCancelled } from '../lib/api';
import { formatPrice } from '../lib/format';
import { useCart, cartItemFromProduct } from '../context/cartContextValue';
import { ArticleMeta, CompactArticle } from '../components/blog/ArticleParts';

const SITE_URL = (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '');
const dateFormatter = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
const formatDate = (v) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? dateFormatter.format(d) : '';
};

// Body blocks come from the backend as data and render as text, never as raw HTML
function Block({ block }) {
  switch (block.type) {
    case 'heading':
      return <h2 className="mt-12 text-2xl font-extrabold text-gray-900">{block.text}</h2>;
    case 'paragraph':
      return <p className="mt-5 text-lg leading-[2] text-gray-700">{block.text}</p>;
    case 'list':
      return (
        <ul className="mt-5 space-y-3">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3 text-lg leading-[1.9] text-gray-700">
              <span aria-hidden="true" className="mt-[0.85em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-600" />
              {item}
            </li>
          ))}
        </ul>
      );
    case 'steps':
      return (
        <ol className="mt-6 space-y-5">
          {block.items.map((item, i) => (
            <li key={item} className="flex gap-4 text-lg leading-[1.9] text-gray-700">
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-600 text-sm font-extrabold text-white"
              >
                {i + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      );
    case 'tip':
      return (
        <aside className="mt-8 flex gap-4 rounded-2xl bg-accent-50 p-5 md:p-6">
          <Lightbulb className="h-6 w-6 shrink-0 text-accent-600" aria-hidden="true" />
          <div>
            <p className="text-sm font-extrabold tracking-[0.15em] text-accent-600">نصيحة</p>
            <p className="mt-1 leading-[1.9] text-gray-800">{block.text}</p>
          </div>
        </aside>
      );
    default:
      return null;
  }
}

function ArticleProduct({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const add = () => {
    addItem(cartItemFromProduct(product));
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1500);
  };

  return (
    <li className="group relative flex flex-col rounded-2xl bg-white p-4 shadow-sm">
      <div className="overflow-hidden rounded-xl bg-gray-50">
        <img
          src={product.thumbnail}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-square w-full object-contain transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <h3 className="mt-4 text-sm font-bold text-gray-900 line-clamp-2">
        <Link to={`/product/${product.id}`} className="before:absolute before:inset-0">
          {product.title}
        </Link>
      </h3>
      <p className="mt-1 font-extrabold text-accent-600">{formatPrice(product.price)}</p>
      <div className="relative z-10 mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={add}
          disabled={product.inStock === false}
          className={`btn flex-1 justify-center text-white transition-colors duration-300 ${
            added ? 'bg-green-600 hover:bg-green-600' : 'btn-primary'
          }`}
        >
          {added ? <Check className="h-4 w-4" aria-hidden="true" /> : <ShoppingCart className="h-4 w-4" aria-hidden="true" />}
          {product.inStock === false ? 'غير متوفر' : added ? 'تمت الإضافة' : 'أضيفي للسلة'}
        </button>
        <WishlistButton item={cartItemFromProduct(product)} variant="square" className="!h-10 !w-10" />
      </div>
    </li>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const [state, setState] = useState({ slug: '', article: null, error: null });
  const [related, setRelated] = useState([]);
  const loading = state.slug !== slug;

  useEffect(() => {
    const controller = new AbortController();
    getArticle(slug, { signal: controller.signal })
      .then((article) => {
        setState({ slug, article, error: null });
        setRelated([]);
        return getArticles({ signal: controller.signal, category: article.categorySlug, exclude: slug, limit: 2 });
      })
      .then(async (res) => {
        // Same category first, then the newest from other categories to fill the row
        let list = res.articles;
        if (list.length < 2) {
          const latest = await getArticles({ signal: controller.signal, exclude: slug, limit: 3 });
          const seen = new Set(list.map((a) => a.slug));
          list = [...list, ...latest.articles.filter((a) => !seen.has(a.slug))].slice(0, 2);
        }
        setRelated(list);
      })
      .catch((err) => {
        if (isCancelled(err)) return;
        setState((s) => (s.slug === slug ? s : { slug, article: null, error: isNotFound(err) ? 'not-found' : 'failed' }));
      });
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const { article, error } = state;

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-gradient-to-b from-brand-light to-brand-500">
        <div className="container-page py-16 animate-pulse" aria-busy="true">
          <div className="mx-auto h-3 w-32 rounded bg-white/60" />
          <div className="mx-auto mt-5 h-9 w-2/3 rounded bg-white/60" />
          <div className="mx-auto mt-10 aspect-[16/9] max-w-5xl rounded-[2rem] bg-white/60" />
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="min-h-[70vh] bg-gradient-to-b from-brand-light to-brand-500 flex items-center">
        <Seo title="المقال مش موجود" path={`/blog/${slug}`} noindex />
        <div className="container-page py-16 text-center">
          <h1 className="text-display text-gray-900">
            {error === 'not-found' ? 'المقال ده مش موجود' : 'مقدرناش نحمل المقال'}
          </h1>
          <p className="mt-4 text-gray-600">
            {error === 'not-found' ? 'يمكن اتشال أو اللينك فيه غلطة.' : 'جربي تاني بعد شوية.'}
          </p>
          <Link to="/blog" className="btn btn-primary mt-8">
            كل المقالات
          </Link>
        </div>
      </div>
    );
  }

  const published = formatDate(article.publishedAt);
  const image = article.image.startsWith('http') ? article.image : `${SITE_URL}${article.image}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    image: [image],
    datePublished: article.publishedAt || undefined,
    publisher: { '@type': 'Organization', name: 'مكه ستور' },
    mainEntityOfPage: `${SITE_URL}/blog/${article.slug}`,
  };

  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500">
      <Seo
        title={article.seoTitle || article.title}
        description={article.seoDescription || article.excerpt}
        path={`/blog/${article.slug}`}
        image={image}
      />
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      <article>
        <header className="container-page pt-10 md:pt-16 text-center">
          <nav aria-label="مسار الصفحة" className="text-xs text-gray-500">
            <ol className="flex flex-wrap justify-center gap-2">
              <li><Link to="/" className="hover:text-accent-600">الرئيسية</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/blog" className="hover:text-accent-600">المقالات</Link></li>
              {article.categoryName && (
                <>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link to={`/blog?category=${article.categorySlug}`} className="hover:text-accent-600">
                      {article.categoryName}
                    </Link>
                  </li>
                </>
              )}
            </ol>
          </nav>

          <ArticleMeta article={article} className="mt-8 justify-center" />
          <h1 className="mx-auto mt-4 max-w-3xl text-3xl md:text-5xl font-extrabold leading-[1.35] text-gray-900">
            {article.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-gray-600">{article.excerpt}</p>
          {published && (
            <p className="mt-5 text-sm text-gray-500">
              <time dateTime={article.publishedAt}>{published}</time>
            </p>
          )}
        </header>

        <div className="container-page mt-10 md:mt-14">
          <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-45px_rgba(30,60,50,0.6)]">
            <img src={article.image} alt="" fetchPriority="high" className="aspect-[16/9] w-full object-cover" />
          </div>
        </div>

        <div className="container-page">
          <div className="mx-auto -mt-10 md:-mt-16 max-w-3xl rounded-[2rem] bg-white/95 px-6 py-10 md:px-14 md:py-14 shadow-sm relative">
            {article.body.map((block, i) => (
              <Block key={i} block={block} />
            ))}
            <p className="mt-12 border-t border-gray-100 pt-6 text-sm text-gray-500">
              المعلومات دي للتوعية، ومش بديل عن استشارة طبيب الجلدية.
            </p>
          </div>
        </div>
      </article>

      {article.products.length > 0 && (
        <section aria-labelledby="article-products" className="container-page mt-16">
          <div className="mx-auto max-w-5xl">
            <p className="text-center text-xs font-bold tracking-[0.3em] text-accent-600">من المقال</p>
            <h2 id="article-products" className="mt-3 text-center text-2xl md:text-3xl font-extrabold text-gray-900">
              المنتجات اللي اتكلمنا عنها
            </h2>
            <ul className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {article.products.map((p) => (
                <ArticleProduct key={p.id} product={p} />
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="related-articles" className="container-page py-16 md:py-20">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-end justify-between gap-4">
            <h2 id="related-articles" className="text-2xl font-extrabold text-gray-900">
              {related.length ? 'مقالات تانية ممكن تعجبك' : 'اكتشفي مقالات أكتر'}
            </h2>
            <Link to="/blog" className="text-sm font-bold text-accent-600 hover:underline whitespace-nowrap">
              كل المقالات ←
            </Link>
          </div>
          {related.length > 0 && (
            <ul className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
              {related.map((a) => (
                <li key={a.id} className="rounded-2xl bg-white/70 p-4">
                  <CompactArticle article={a} headingLevel="h3" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
