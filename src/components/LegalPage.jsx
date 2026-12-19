import { Link } from 'react-router-dom';
import Seo from './Seo';

/**
 * Shared layout for the legal pages (terms, privacy): title, last update, a table of contents
 * and numbered sections, the way big stores lay them out so a customer can jump to one part.
 * sections: [{ id, title, body: ReactNode }]
 */
export default function LegalPage({ title, description, path, Icon, intro, updated, sections }) {
  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-screen py-10 px-4 md:px-8 text-right" dir="rtl">
      <Seo title={title} description={description} path={path} />
      <article className="max-w-4xl mx-auto bg-white/60 rounded-3xl shadow-md p-6 md:p-10 border border-gray-100 space-y-6">
        <header className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-100 text-pink-600 rounded-full mb-4">
            <Icon className="w-8 h-8" aria-hidden="true" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">{title}</h1>
          {updated && <p className="text-xs text-gray-500 mt-2">آخر تحديث: {updated}</p>}
          {intro && <p className="text-gray-600 mt-3 max-w-2xl mx-auto leading-relaxed">{intro}</p>}
        </header>

        <nav aria-label="محتويات الصفحة" className="rounded-2xl bg-white/80 border border-white/70 p-5">
          <p className="text-sm font-bold text-gray-900 mb-2">المحتويات</p>
          <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm list-decimal pr-5 text-pink-700">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="hover:underline">{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map((s, i) => (
          <section key={s.id} aria-labelledby={s.id} className="rounded-2xl bg-white/80 border border-white/70 p-5 sm:p-6">
            <h2 id={s.id} className="scroll-mt-28 text-lg font-bold text-gray-900 mb-3">
              {i + 1}. {s.title}
            </h2>
            <div className="text-sm text-gray-700 leading-loose space-y-2">{s.body}</div>
          </section>
        ))}

        <p className="text-center text-xs text-gray-500">
          عندك سؤال؟ <Link to="/contact" className="text-pink-700 font-bold hover:underline">تواصلي معانا</Link>
        </p>
      </article>
    </div>
  );
}

/** A bulleted list inside a section */
export function Bullets({ items }) {
  return (
    <ul className="space-y-1.5">
      {items.map((t, i) => (
        <li key={i} className="flex items-start gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-pink-600 mt-2.5 flex-shrink-0" aria-hidden="true" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}
