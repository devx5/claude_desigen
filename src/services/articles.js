import { api } from '../lib/api';
import { normalizeProduct } from './products';
import { SAMPLE_ARTICLES } from './articles.sample';

/**
 * Blog articles. Components call these functions only, so connecting Laravel = flip ENDPOINT_READY.
 *
 * Backend contract (Laravel, /api/v1):
 *
 * GET /articles?category=skincare&limit=12&page=1&exclude=slug
 *   Only published articles (published_at <= now), newest first, featured first when featured=1.
 *   -> { data: [ArticleSummary], meta: { current_page, last_page, total } }
 *
 * GET /articles/{slug}
 *   -> { data: Article }   404 when missing or not published yet
 *
 * ArticleSummary: { id, slug, title, excerpt, cover_image_url, read_minutes, published_at,
 *                   is_featured, category: { slug, name } }
 * Article: ArticleSummary + {
 *   body: [Block],                 // structured, rendered as text (no raw HTML, so no XSS)
 *   products: [Product],           // same shape as GET /products items
 *   seo: { title, description } | null
 * }
 * Block: { type: 'heading', text } | { type: 'paragraph', text } | { type: 'list', items: [text] }
 *      | { type: 'steps', items: [text] } | { type: 'tip', text }
 */
const ENDPOINT_READY = false;

const BLOCK_TYPES = new Set(['heading', 'paragraph', 'list', 'steps', 'tip']);

function normalizeBlock(raw) {
  if (!raw || !BLOCK_TYPES.has(raw.type)) return null;
  if (raw.type === 'list' || raw.type === 'steps') {
    const items = (Array.isArray(raw.items) ? raw.items : []).map((i) => String(i ?? '').trim()).filter(Boolean);
    return items.length ? { type: raw.type, items } : null;
  }
  const text = String(raw.text ?? '').trim();
  return text ? { type: raw.type, text } : null;
}

export function normalizeArticle(raw) {
  if (!raw || typeof raw !== 'object' || !raw.slug) return null;
  const category = raw.category && typeof raw.category === 'object' ? raw.category : {};
  return {
    id: raw.id,
    slug: String(raw.slug),
    title: String(raw.title ?? ''),
    excerpt: String(raw.excerpt ?? ''),
    image: String(raw.cover_image_url ?? ''),
    readMinutes: Math.max(1, Number(raw.read_minutes) || 1),
    publishedAt: raw.published_at || '',
    isFeatured: Boolean(raw.is_featured),
    categorySlug: String(category.slug ?? ''),
    categoryName: String(category.name ?? ''),
    body: (Array.isArray(raw.body) ? raw.body : []).map(normalizeBlock).filter(Boolean),
    products: (Array.isArray(raw.products) ? raw.products : []).map(normalizeProduct).filter(Boolean),
    seoTitle: raw.seo?.title || '',
    seoDescription: raw.seo?.description || '',
  };
}

// ---- Sample responses: the same JSON the backend will send, served while ENDPOINT_READY is false ----
function sampleList({ category, limit = 12, page = 1, exclude, featured } = {}) {
  let list = SAMPLE_ARTICLES.filter((a) => new Date(a.published_at) <= new Date());
  if (category) list = list.filter((a) => a.category.slug === category);
  if (exclude) list = list.filter((a) => a.slug !== exclude);
  list.sort((a, b) => {
    if (featured && a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
    return new Date(b.published_at) - new Date(a.published_at);
  });
  const total = list.length;
  const start = (page - 1) * limit;
  const SUMMARY_KEYS = ['id', 'slug', 'title', 'excerpt', 'cover_image_url', 'read_minutes', 'published_at', 'is_featured', 'category'];
  const data = list.slice(start, start + limit).map((a) => Object.fromEntries(SUMMARY_KEYS.map((k) => [k, a[k]])));
  return { data, meta: { current_page: page, last_page: Math.max(1, Math.ceil(total / limit)), total } };
}

function sampleOne(slug) {
  const found = SAMPLE_ARTICLES.find((a) => a.slug === slug && new Date(a.published_at) <= new Date());
  if (!found) {
    const err = new Error('Not found');
    err.response = { status: 404 };
    throw err;
  }
  return { data: found };
}

/** { articles: [...], meta: { page, lastPage, total } } */
export async function getArticles({ signal, category, limit, page, exclude, featured } = {}) {
  const params = { category: category || undefined, limit, page, exclude, featured: featured ? 1 : undefined };
  const body = ENDPOINT_READY ? (await api.get('/articles', { signal, params })).data : sampleList(params);
  const list = Array.isArray(body?.data) ? body.data : [];
  return {
    articles: list.map(normalizeArticle).filter(Boolean),
    meta: {
      page: Number(body?.meta?.current_page) || 1,
      lastPage: Number(body?.meta?.last_page) || 1,
      total: Number(body?.meta?.total) || list.length,
    },
  };
}

/** One article, or throws (err.response.status === 404 when it does not exist) */
export async function getArticle(slug, { signal } = {}) {
  const body = ENDPOINT_READY
    ? (await api.get(`/articles/${encodeURIComponent(slug)}`, { signal })).data
    : sampleOne(slug);
  const article = normalizeArticle(body?.data ?? body);
  if (!article) throw new Error('Invalid article');
  return article;
}

export function isNotFound(error) {
  return error?.response?.status === 404;
}
