import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionHeading from './ui/SectionHeading';
import { getArticles } from '../services/articles';
import { useInView } from '../hooks/useInView';
import { isCancelled } from '../lib/api';
import { FeaturedArticle, CompactArticle, ArticleSkeleton } from './blog/ArticleParts';

// Latest articles from the backend: the featured (or newest) one big, the next two beside it.
// A new article published in the dashboard replaces these by itself.
function BeautyTipsBlog() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sectionRef, inView] = useInView();

  // Ask the server only when the visitor scrolls near this section
  useEffect(() => {
    if (!inView) return undefined;
    const controller = new AbortController();
    getArticles({ signal: controller.signal, limit: 3, featured: true })
      .then(({ articles: list }) => setArticles(list))
      .catch((err) => {
        if (!isCancelled(err)) setArticles([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [inView]);

  if (!loading && articles.length === 0) return null;
  const [featured, ...rest] = articles;

  return (
    <section ref={sectionRef} className="section bg-gradient-to-b from-brand-500 to-brand-light">
      <div className="container-page">
        <div className="panel">
          <SectionHeading
            eyebrow="دليلك الجمالي"
            title="نصائح ومقالات للعناية بجمالك"
            subtitle="أسرار العناية بالبشرة والشعر وروتينات المكياج اليومية"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10" aria-busy={loading}>
            <div className="lg:col-span-7">
              {loading ? <ArticleSkeleton /> : <FeaturedArticle article={featured} />}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-start gap-8 lg:gap-10">
              {loading
                ? [0, 1].map((i) => <ArticleSkeleton key={i} compact />)
                : rest.map((article, i) => (
                    <div key={article.id} className={i > 0 ? 'lg:border-t lg:border-gray-900/10 lg:pt-10' : ''}>
                      <CompactArticle article={article} />
                    </div>
                  ))}
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <Link to="/blog" className="btn btn-outline">
              كل المقالات
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BeautyTipsBlog;
