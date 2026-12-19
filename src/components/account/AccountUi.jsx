import { Link } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';

/* Shared pieces of the "حسابي" pages, so every section looks the same. */

export const card = 'rounded-2xl bg-white/90 border border-white/70 shadow-[0_20px_50px_-30px_rgba(30,60,50,0.5)]';

/** Section title. On phones it also shows "← حسابي" (the menu lives on the account home there). */
export function SectionHeader({ title, description, action }) {
  return (
    <header className="mb-5">
      <Link to="/account" className="lg:hidden inline-flex items-center gap-1 text-sm font-bold text-gray-600 hover:text-pink-600 mb-3">
        <ArrowRight className="w-4 h-4" aria-hidden="true" /> حسابي
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900">{title}</h1>
          {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}

/** A white block with an optional title row */
export function Panel({ title, description, children, className = '', titleId }) {
  return (
    <section className={`${card} p-5 sm:p-6 ${className}`} aria-labelledby={title ? titleId : undefined}>
      {title && (
        <div className="mb-4">
          <h2 id={titleId} className="text-base font-bold text-gray-900">{title}</h2>
          {description && <p className="text-xs text-gray-500 mt-1 leading-relaxed">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Secondary/outline button (primary actions use SubmitButton or .btn-primary) */
export function GhostButton({ loading, children, danger, className = '', ...props }) {
  return (
    <button
      type="button"
      disabled={loading || props.disabled}
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 min-h-10 px-4 rounded-xl border text-sm font-bold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        danger
          ? 'border-red-200 text-red-600 bg-white hover:bg-red-50'
          : 'border-pink-200 text-pink-700 bg-white hover:bg-pink-50'
      } ${className}`}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** One label/value row in a details list */
export function InfoRow({ label, children, action }) {
  return (
    <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3.5 border-b border-gray-100 last:border-0">
      <dt className="w-32 shrink-0 text-xs font-bold text-gray-500">{label}</dt>
      <dd className="flex-1 min-w-0 text-sm text-gray-900">{children}</dd>
      {action}
    </dl>
  );
}

/** On/off switch (a real checkbox for keyboard and screen readers) */
export function Toggle({ checked, onChange, label, hint, disabled }) {
  return (
    <label className={`flex items-start gap-4 py-4 border-b border-gray-100 last:border-0 ${disabled ? 'opacity-70' : 'cursor-pointer'}`}>
      <span className="flex-1">
        <span className="block text-sm font-bold text-gray-900">{label}</span>
        {hint && <span className="block text-xs text-gray-500 mt-0.5 leading-relaxed">{hint}</span>}
      </span>
      <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange?.(e.target.checked)} />
      <span
        aria-hidden="true"
        className="relative mt-0.5 w-11 h-6 shrink-0 rounded-full bg-gray-300 transition-colors peer-checked:bg-pink-600 peer-focus-visible:ring-4 peer-focus-visible:ring-pink-100 after:absolute after:top-0.5 after:right-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:-translate-x-5"
      />
    </label>
  );
}

/** Placeholder blocks while a section loads */
export function Skeleton({ rows = 3 }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={`${card} h-20 animate-pulse`} />
      ))}
    </div>
  );
}
