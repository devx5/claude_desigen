import { useEffect, useState } from 'react';
import { RotateCcw, Save, X } from 'lucide-react';
import { DEFAULT_CONFIG } from './ReviewConfig';
import { sanitizeExternalUrl } from './ReviewHelpers';

function cleanUrlField(rawValue, fallbackValue = '') {
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) return fallbackValue;
  const sanitized = sanitizeExternalUrl(trimmed, '');
  return sanitized || fallbackValue;
}

export default function SettingsModal({
  isOpen,
  currentConfig,
  onClose,
  onSave,
  onReset,
}) {
  const [formState, setFormState] = useState(currentConfig || DEFAULT_CONFIG);

  useEffect(() => {
    if (isOpen) {
      setFormState({ ...DEFAULT_CONFIG, ...(currentConfig || {}) });
    }
  }, [isOpen, currentConfig]);

  if (!isOpen) return null;

  const handleChange = (field) => (e) => {
    setFormState((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = {
      brandName:
        String(formState.brandName || '').trim().slice(0, 80) ||
        DEFAULT_CONFIG.brandName,
      tagline:
        String(formState.tagline || '').trim().slice(0, 160) ||
        DEFAULT_CONFIG.tagline,
      googleReviewUrl: cleanUrlField(
        formState.googleReviewUrl,
        DEFAULT_CONFIG.googleReviewUrl
      ),
      discountCode: String(formState.discountCode || '')
        .trim()
        .toUpperCase()
        .slice(0, 30),
      discountNote: String(formState.discountNote || '').trim().slice(0, 160),
      whatsappNumber: String(formState.whatsappNumber || '').trim().slice(0, 25),
      storeUrl: cleanUrlField(formState.storeUrl, ''),
      instagramUrl: cleanUrlField(formState.instagramUrl, ''),
      tiktokUrl: cleanUrlField(formState.tiktokUrl, ''),
      facebookUrl: cleanUrlField(formState.facebookUrl, ''),
    };
    onSave(cleaned);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات صفحة التقييم"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-stone-200 shadow-2xl p-5 sm:p-6 space-y-4 text-right">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-stone-900">
              تخصيص بيانات المتجر والروابط
            </h2>
            <p className="text-xs text-stone-500">
              تُحفظ التعديلات محلياً على المتصفح الحالي
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="p-2 rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">اسم البراند / المتجر</label>
            <input
              type="text"
              maxLength={80}
              value={formState.brandName}
              onChange={handleChange('brandName')}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">العبارة الترحيبية</label>
            <input
              type="text"
              maxLength={160}
              value={formState.tagline}
              onChange={handleChange('tagline')}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">رابط تقييم Google</label>
            <input
              type="text"
              dir="ltr"
              maxLength={500}
              value={formState.googleReviewUrl}
              onChange={handleChange('googleReviewUrl')}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">كود الخصم</label>
              <input
                type="text"
                dir="ltr"
                maxLength={30}
                value={formState.discountCode}
                onChange={handleChange('discountCode')}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">رقم واتساب الإدارة</label>
              <input
                type="text"
                dir="ltr"
                maxLength={25}
                placeholder="2010xxxxxxxx"
                value={formState.whatsappNumber}
                onChange={handleChange('whatsappNumber')}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">رسالة كود الخصم</label>
            <input
              type="text"
              maxLength={160}
              value={formState.discountNote}
              onChange={handleChange('discountNote')}
              className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">رابط المتجر</label>
              <input
                type="text"
                dir="ltr"
                maxLength={500}
                value={formState.storeUrl}
                onChange={handleChange('storeUrl')}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">رابط إنستغرام</label>
              <input
                type="text"
                dir="ltr"
                maxLength={500}
                value={formState.instagramUrl}
                onChange={handleChange('instagramUrl')}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">رابط تيك توك</label>
              <input
                type="text"
                dir="ltr"
                maxLength={500}
                value={formState.tiktokUrl}
                onChange={handleChange('tiktokUrl')}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">رابط فيسبوك</label>
              <input
                type="text"
                dir="ltr"
                maxLength={500}
                value={formState.facebookUrl}
                onChange={handleChange('facebookUrl')}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-100">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>استعادة الافتراضي</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-bold transition cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold transition cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>حفظ التغييرات</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}