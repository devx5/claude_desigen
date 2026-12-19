import { useSyncExternalStore } from 'react';
import {
  ANALYTICS_CONFIGURED,
  getConsent,
  isConsentSettingsOpen,
  setConsent,
  subscribeConsent,
} from '../lib/analytics';

// Shown until the visitor chooses, and again from the footer's "خيارات الخصوصية".
// Hidden when no analytics ID is set (production), visible in development so it can be reviewed.
const ENABLED = ANALYTICS_CONFIGURED || import.meta.env.DEV;

export default function ConsentBanner() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => null);
  const open = useSyncExternalStore(subscribeConsent, isConsentSettingsOpen, () => false);

  if (!ENABLED || (consent && !open)) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="خيارات الخصوصية"
      dir="rtl"
      className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:left-4 sm:bottom-4 sm:max-w-sm z-[1500] rounded-2xl bg-white/95 backdrop-blur-md border border-white/60 shadow-[0_20px_50px_-20px_rgba(30,60,50,0.55)] p-4 text-right"
    >
      <p className="text-sm font-bold text-gray-900">خصوصيتك تهمنا</p>
      <p className="text-xs text-gray-600 leading-relaxed mt-1.5">
        بنستخدم أدوات قياس (Google Analytics و Meta) عشان نعرف إيه اللي بيعجبك ونحسّن الموقع والعروض.
        مش بنبيع بياناتك، وتقدري تغيّري اختيارك في أي وقت من «خيارات الخصوصية» تحت في الموقع.
      </p>
      <div className="flex gap-2 mt-3">
        <button type="button" onClick={() => setConsent('granted')} className="btn btn-primary flex-1 text-xs py-2">
          موافقة
        </button>
        <button
          type="button"
          onClick={() => setConsent('denied')}
          className="flex-1 text-xs font-bold py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
        >
          رفض
        </button>
      </div>
    </div>
  );
}
