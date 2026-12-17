import { useEffect, useRef, useState } from 'react';
import { Check, Copy, TicketPercent } from 'lucide-react';
import { copyToClipboard } from './ReviewHelpers';

export default function DiscountCard({
  discountCode,
  discountNote,
  hasReviewed,
  onRevealCode,
  onShowToast,
}) {
  const [copiedDiscount, setCopiedDiscount] = useState(false);
  const copyTimerRef = useRef(null);
  const isMountedRef = useRef(true);

  const safeCode = String(discountCode || '').trim().slice(0, 40);
  const safeNote = String(discountNote || '').trim().slice(0, 140);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!safeCode) return null;

  const notify = (message) => {
    if (typeof onShowToast === 'function' && isMountedRef.current) {
      onShowToast(message);
    }
  };

  const handleReveal = () => {
    if (typeof onRevealCode === 'function') {
      onRevealCode();
    }
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(safeCode);
    if (!isMountedRef.current) return;

    if (ok) {
      setCopiedDiscount(true);
      notify(`تم نسخ كود الخصم: ${safeCode}`);
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        if (isMountedRef.current) {
          setCopiedDiscount(false);
        }
      }, 2000);
    } else {
      notify(`تعذر النسخ تلقائياً، الكود هو: ${safeCode}`);
    }
  };

  return (
    <div className="rounded-2xl border border-accent-200/90 bg-gradient-to-l from-accent-50/90 to-white sm:p-4">
      <div className="flex items-center justify-between py-5">
        <div className="flex items-center text-right pb-5">
          <span className="w-8 h-8 rounded-xl bg-accent-100 text-amber-700 flex items-center justify-center shrink-0">
            <TicketPercent className="w-4 h-4" />
          </span>
          <div>
            <p className="text-xs sm:text-sm font-bold text-gray-900">
              {safeNote || 'هدية تقدير لتجربتك معانا'}
            </p>
            <p className="text-[11px] text-gray-500">
              {hasReviewed
                ? 'شكراً لتقييمك! استخدم الكود التالي في طلبك القادم:'
                : 'اضغط لإظهار أو نسخ كود الخصم الخاص بالعملاء'}
            </p>
          </div>
        </div>

        {!hasReviewed && (
          <button
            type="button"
            onClick={handleReveal}
            className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition shrink-0"
          >
            إظهار الكود
          </button>
        )}
      </div>

      {hasReviewed && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-gray-900 text-white">
          <span
            dir="ltr"
            className="font-mono text-sm font-extrabold tracking-wider text-amber-300"
          >
            {safeCode}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition"
          >
            {copiedDiscount ? (
              <>
                <Check className="w-3.5 h-3.5 text-brand-400" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-amber-300" />
                <span>نسخ الكود</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}