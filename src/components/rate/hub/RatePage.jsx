import { useEffect, useRef, useState } from 'react';
import { DEFAULT_CONFIG } from './ReviewConfig';
import {
  copyToClipboard,
  loadSavedConfig,
  persistConfig,
  sanitizeExternalUrl,
} from './ReviewHelpers';
import TopToolbar from './TopToolbar';
import BrandHeader from './BrandHeader';
import GoogleReviewCard from './GoogleReviewCard';
import DiscountCard from './DiscountCard';
import ImpressionSection from './ImpressionSection';
import ReachChannels from './ReachChannels';
import PrivateFeedback from './PrivateFeedback';
import SettingsModal from './SettingsModal';
import Toast from './Toast';

const ALLOWED_KEYS = Object.keys(DEFAULT_CONFIG);
const URL_KEYS = new Set([
  'googleReviewUrl',
  'storeUrl',
  'instagramUrl',
  'tiktokUrl',
  'facebookUrl',
]);

function normalizeConfig(rawConfig) {
  const source =
    rawConfig && typeof rawConfig === 'object' && !Array.isArray(rawConfig)
      ? rawConfig
      : {};
  const next = { ...DEFAULT_CONFIG };

  for (const key of ALLOWED_KEYS) {
    if (typeof source[key] === 'string') {
      const trimmed = source[key].trim();
      next[key] = URL_KEYS.has(key)
        ? sanitizeExternalUrl(trimmed, DEFAULT_CONFIG[key])
        : trimmed;
    }
  }

  return next;
}

export default function RatePage() {
  const [config, setConfig] = useState(() => loadSavedConfig());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copiedPageLink, setCopiedPageLink] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [hasReviewed, setHasReviewed] = useState(false);

  const toastTimerRef = useRef(null);
  const pageLinkTimerRef = useRef(null);

  const showToast = (message) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
    }, 2500);
  };

  useEffect(() => {
    const prevDir = document.documentElement.dir;
    const prevLang = document.documentElement.lang;

    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';

    return () => {
      document.documentElement.dir = prevDir;
      document.documentElement.lang = prevLang;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (pageLinkTimerRef.current) window.clearTimeout(pageLinkTimerRef.current);
    };
  }, []);

  const handleCopyPageLink = async () => {
    const ok = await copyToClipboard(window.location.href);
    if (ok) {
      setCopiedPageLink(true);
      showToast('تم نسخ رابط الصفحة لمشاركته مع عملائك');
      if (pageLinkTimerRef.current) {
        window.clearTimeout(pageLinkTimerRef.current);
      }
      pageLinkTimerRef.current = window.setTimeout(() => {
        setCopiedPageLink(false);
      }, 2000);
    } else {
      showToast('يمكنك نسخ الرابط مباشرة من شريط المتصفح');
    }
  };

  const handleSaveSettings = (cleanedConfig) => {
    const safeConfig = normalizeConfig(cleanedConfig);
    setConfig(safeConfig);
    const saved = persistConfig(safeConfig);
    setSettingsOpen(false);
    showToast(
      saved
        ? 'تم حفظ وتحديث بيانات المتجر الأونلاين'
        : 'تم التحديث مؤقتاً (تعذر الحفظ في التخزين المحلي)'
    );
  };

  const handleResetSettings = () => {
    const resetConfig = { ...DEFAULT_CONFIG };
    setConfig(resetConfig);
    persistConfig(resetConfig);
    setSettingsOpen(false);
    showToast('تمت استعادة الإعدادات الافتراضية');
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gradient-to-b from-brand-light via-brand-500 to-night text-stone-900 flex flex-col justify-between"
    >
      <TopToolbar
        copiedPageLink={copiedPageLink}
        onCopyPageLink={handleCopyPageLink}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="w-full max-w-xl mx-auto px-4 sm:py-8 flex-grow flex flex-col justify-center">
        <div className="w-full bg-white/70 rounded-[2rem] border border-stone-200/80 shadow-xl shadow-stone-900/5 sm:p-8 space-y-6">
          <BrandHeader brandName={config.brandName} tagline={config.tagline} />

          <section aria-label="تقييم جوجل وكود الخصم" className="pt-5">
            <GoogleReviewCard
              googleReviewUrl={config.googleReviewUrl}
              onReviewClick={() => setHasReviewed(true)}
            />
            <DiscountCard
              discountCode={config.discountCode}
              discountNote={config.discountNote}
              hasReviewed={hasReviewed}
              onRevealCode={() => setHasReviewed(true)}
              onShowToast={showToast}
            />
          </section>

          <ImpressionSection brandName={config.brandName} onShowToast={showToast} />

          <ReachChannels config={config} />

          <PrivateFeedback
            brandName={config.brandName}
            whatsappNumber={config.whatsappNumber}
            onShowToast={showToast}
          />
        </div>
      </main>

      <footer className="w-full max-w-xl mx-auto px-4 pb-6 pt-2 text-center text-sm text-white">
        شكراً لثقتك في {config.brandName} — رأيك دائماً محل تقدير واهتمام
      </footer>

      <SettingsModal
        isOpen={settingsOpen}
        currentConfig={config}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
        onReset={handleResetSettings}
      />

      <Toast message={toastMessage} />
    </div>
  );
}