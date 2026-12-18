import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo';
import { getArticles } from '../services/articles';
import { isCancelled } from '../lib/api';
import { STORE_CATEGORIES } from '../lib/catalog';
import { ArticleCard, FeaturedArticle, ArticleSkeleton } from '../components/blog/ArticleParts';

const PAGE_SIZE = 9;
// Categories the blog writes about (slugs match the products' categories)
const BLOG_CATEGORIES = ['skincare', 'haircare', 'makeup', 'bodycare', 'fragrances']
  .map((slug) => STORE_CATEGORIES.find((c) => c.slug === slug))
  .filter(Boolean);

export default function BlogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('category') || '';
  const category = BLOG_CATEGORIES.some((c) => c.slug === requested) ? requested : '';
  const categoryName = BLOG_CATEGORIES.find((c) => c.slug === category)?.name || '';

  const [state, setState] = useState({ key: '', articles: [], page: 1, lastPage: 1, error: false });
  const [loadingMore, setLoadingMore] = useState(false);
  const loading = state.key !== category;

  // First page whenever the category changes
  useEffect(() => {
    const controller = new AbortController();
    getArticles({ signal: controller.signal, category, limit: PAGE_SIZE, page: 1 })
      .then(({ articles, meta }) =>
        setState({ key: category, articles, page: meta.page, lastPage: meta.lastPage, error: false }),
      )
      .catch((err) => {
        if (!isCancelled(err)) setState({ key: category, articles: [], page: 1, lastPage: 1, error: true });
      });
    return () => controller.abort();
  }, [category]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const { articles, meta } = await getArticles({ category, limit: PAGE_SIZE, page: state.page + 1 });
      setState((s) => ({ ...s, articles: [...s.articles, ...articles], page: meta.page, lastPage: meta.lastPage }));
    } finally {
      setLoadingMore(false);
    }
  };

  const pick = (slug) => setSearchParams(slug ? { category: slug } : {});

  // The newest story leads the page when no filter is applied
  const [lead, ...others] = category ? [null, ...state.articles] : state.articles;

  return (
    <div className="min-h-[70vh] bg-gradient-to-b from-brand-light to-brand-500">
      <Seo
        title={categoryName ? `مقالات ${categoryName}` : 'دليلك الجمالي'}
        description="مقالات ونصائح للعناية بالبشرة والشعر والمكياج من مكه ستور."
        path={category ? `/blog?category=${category}` : '/blog'}
      />

      <div className="container-page py-10 md:py-16">
        <header className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold tracking-[0.3em] text-accent-600">مجلة مكه ستور</p>
          <h1 className="mt-3 text-display text-gray-900">{categoryName || 'دليلك الجمالي'}</h1>
          <span aria-hidden="true" className="mx-auto mt-5 block h-px w-16 bg-accent-600/60" />
          <p className="mt-5 text-gray-600 leading-relaxed">
            نصايح حقيقية وروتينات سهلة للعناية بجمالك، من فريق مكه ستور.
          </p>
        </header>

        <nav aria-label="أقسام المقالات" className="mt-10 -mx-4 px-4 pb-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ul className="flex md:justify-center gap-2 w-max md:w-auto mx-auto">
            {[{ slug: '', name: 'الكل' }, ...BLOG_CATEGORIES].map((c) => {
              const active = c.slug === category;
              return (
                <li key={c.slug || 'all'}>
                  <button
                    type="button"
                    onClick={() => pick(c.slug)}
                    aria-pressed={active}
                    className={`rounded-full px-5 py-2 text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      active ? 'bg-gray-900 text-white' : 'bg-white/80 text-gray-700 hover:bg-white hover:text-accent-600'
                    }`}
                  >
                    {c.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-10 panel" aria-busy={loading}>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[0, 1, 2].map((i) => <ArticleSkeleton key={i} />)}
            </div>
          ) : state.articles.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-lg font-extrabold text-gray-900">
                {state.error ? 'مقدرناش نحمل المقالات دلوقتي' : 'لسه مفيش مقالات في القسم ده'}
              </p>
              <p className="mt-2 text-sm text-gray-600">
                {state.error ? 'جربي تاني بعد شوية.' : 'قريباً هننزل مقالات جديدة.'}
              </p>
              <button type="button" onClick={() => pick('')} className="btn btn-outline mt-6">
                كل المقالات
              </button>
            </div>
          ) : (
            <>
              {lead && (
                <div className="mb-12 pb-12 border-b border-gray-900/10 lg:w-4/5 mx-auto">
                  <FeaturedArticle article={lead} headingLevel="h2" eager />
                </div>
              )}
              {others.length > 0 && (
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                  {others.map((a) => (
                    <li key={a.id}>
                      <ArticleCard article={a} />
                    </li>
                  ))}
                </ul>
              )}
              {state.page < state.lastPage && (
                <div className="mt-12 flex justify-center">
                  <button type="button" onClick={loadMore} disabled={loadingMore} className="btn btn-outline">
                    {loadingMore ? 'جاري التحميل...' : 'مقالات أكتر'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <p className="mt-8 text-center text-sm text-gray-700">
          محتارة تختاري إيه لبشرتك؟{' '}
          <Link to="/skin-quiz" className="font-bold text-accent-600 hover:underline">
            اعملي اختبار البشرة
          </Link>
        </p>
      </div>
    </div>
  );
}
