import { Sparkles } from 'lucide-react';

export default function BrandHeader({ brandName, tagline }) {
  const safeBrandName =
    String(brandName || 'متجر مكة').trim().slice(0, 80) || 'متجر مكة';
  const safeTagline = String(tagline || '').trim().slice(0, 240);

  return (
    <div className="text-center space-y-2 pt-2">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-100/90 text-accent-800 text-xs font-bold">
        <Sparkles className="w-3.5 h-3.5" />
        <span>{safeBrandName}</span>
      </div>

      <h1 className="text-xl sm:text-2xl font-black text-gray-900">
        كيف كانت تجربتك معنا؟
      </h1>

      {safeTagline && (
        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
          {safeTagline}
        </p>
      )}
    </div>
  );
}