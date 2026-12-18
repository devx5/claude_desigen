import { Check, Link2, Settings } from 'lucide-react';

export default function TopToolbar({
  copiedPageLink,
  onCopyPageLink,
  onOpenSettings,
}) {
  const isCopied = Boolean(copiedPageLink);

  const handleCopyClick = () => {
    if (typeof onCopyPageLink === 'function') {
      onCopyPageLink();
    }
  };

  const handleSettingsClick = () => {
    if (typeof onOpenSettings === 'function') {
      onOpenSettings();
    }
  };

  return (
    <header className="w-full max-w-xl mx-auto px-4 pt-5 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={handleCopyClick}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 hover:bg-white text-stone-800 border border-stone-200/80 text-xs font-bold shadow-sm transition cursor-pointer"
      >
        {isCopied ? (
          <>
            <Check className="w-4 h-4 text-emerald-600" />
            <span>تم نسخ الرابط</span>
          </>
        ) : (
          <>
            <Link2 className="w-4 h-4 text-stone-600" />
            <span>نسخ رابط الصفحة</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleSettingsClick}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 hover:bg-white text-stone-800 border border-stone-200/80 text-xs font-bold shadow-sm transition cursor-pointer"
      >
        <Settings className="w-4 h-4 text-stone-600" />
        <span>تخصيص البيانات</span>
      </button>
    </header>
  );
}