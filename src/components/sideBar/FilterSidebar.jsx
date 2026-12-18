import FilterPanel from './FilterPanel';

// Desktop sidebar: same size as before, the content comes from FilterPanel (shared with the mobile drawer)
export default function FilterSidebar(props) {
  return (
    <aside
      aria-label="تصفية المنتجات"
      className="w-full bg-white/90 rounded-2xl border border-slate-100 px-6 pt-6 pb-2 shadow-sm min-h-[650px]"
    >
      <FilterPanel {...props} />
    </aside>
  );
}
