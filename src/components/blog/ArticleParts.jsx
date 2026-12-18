import { Link } from 'react-router-dom';

const articlePath = (slug) => `/blog/${encodeURIComponent(slug)}`;

export function ArticleMeta({ article, className = '' }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold tracking-[0.15em] text-accent-600 whitespace-nowrap ${className}`}>
      <span>{article.categoryName}</span>
      <span aria-hidden="true" className="h-px w-6 bg-accent-600/40" />
      <span className="font-medium tracking-normal text-gray-500">{article.readMinutes} دقائق قراءة</span>
    </p>
  );
}

export function ReadMore({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 text-sm font-bold text-gray-900 ${className}`}>
      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat bg-[length:0%_1px] bg-[position:100%_100%] pb-0.5 transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
        اقرئي المقال
      </span>
      <span aria-hidden="true" className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
    </span>
  );
}

/** Big story: image on top, title and excerpt under it. The whole card is one link. */
export function FeaturedArticle({ article, headingLevel: H = 'h3', eager = false }) {
  return (
    <article className="group relative">
      <div className="overflow-hidden rounded-[1.75rem] bg-gray-100 shadow-[0_30px_60px_-35px_rgba(30,60,50,0.5)]">
        <img
          src={article.image}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="aspect-[4/3] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
        />
      </div>
      <div className="mt-6 md:px-2">
        <ArticleMeta article={article} />
        <H className="mt-3 text-2xl md:text-3xl font-extrabold leading-snug text-gray-900">
          <Link to={articlePath(article.slug)} className="before:absolute before:inset-0 focus-visible:outline-none">
            {article.title}
          </Link>
        </H>
        <p className="mt-3 max-w-xl text-gray-600 leading-relaxed">{article.excerpt}</p>
        <ReadMore className="mt-5" />
      </div>
    </article>
  );
}

/** Small story: square image beside the text. */
export function CompactArticle({ article, headingLevel: H = 'h3' }) {
  return (
    <article className="group relative grid grid-cols-[7.5rem_1fr] sm:grid-cols-[10rem_1fr] items-center gap-5">
      <div className="overflow-hidden rounded-2xl bg-gray-100">
        <img
          src={article.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-square w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
        />
      </div>
      <div className="min-w-0">
        <ArticleMeta article={article} />
        <H className="mt-2 text-base sm:text-lg font-extrabold leading-snug text-gray-900 line-clamp-3 sm:line-clamp-2">
          <Link to={articlePath(article.slug)} className="before:absolute before:inset-0 focus-visible:outline-none">
            {article.title}
          </Link>
        </H>
        <p className="mt-2 text-sm text-gray-600 leading-relaxed line-clamp-2">{article.excerpt}</p>
        <ReadMore className="mt-3" />
      </div>
    </article>
  );
}

/** Grid card for the blog page. */
export function ArticleCard({ article }) {
  return (
    <article className="group relative flex flex-col">
      <div className="overflow-hidden rounded-2xl bg-gray-100">
        <img
          src={article.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
        />
      </div>
      <ArticleMeta article={article} className="mt-5" />
      <h2 className="mt-2 text-xl font-extrabold leading-snug text-gray-900 line-clamp-2">
        <Link to={articlePath(article.slug)} className="before:absolute before:inset-0 focus-visible:outline-none">
          {article.title}
        </Link>
      </h2>
      <p className="mt-2 text-sm text-gray-600 leading-relaxed line-clamp-2">{article.excerpt}</p>
      <ReadMore className="mt-4" />
    </article>
  );
}

export function ArticleSkeleton({ compact = false }) {
  return compact ? (
    <div className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-[10rem_1fr] items-center gap-5 animate-pulse" aria-hidden="true">
      <div className="aspect-square rounded-2xl bg-white/60" />
      <div className="space-y-3">
        <div className="h-3 w-24 rounded bg-white/60" />
        <div className="h-4 w-full rounded bg-white/60" />
        <div className="h-4 w-2/3 rounded bg-white/60" />
      </div>
    </div>
  ) : (
    <div className="animate-pulse" aria-hidden="true">
      <div className="aspect-[4/3] rounded-[1.75rem] bg-white/60" />
      <div className="mt-6 h-3 w-28 rounded bg-white/60" />
      <div className="mt-4 h-6 w-3/4 rounded bg-white/60" />
    </div>
  );
}
