import { useState } from 'react';
import { Copy, Send } from 'lucide-react';
import { buildWhatsAppLink, copyToClipboard } from './ReviewHelpers';

export default function PrivateFeedback({ brandName, whatsappNumber, onShowToast }) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [pendingNote, setPendingNote] = useState('');

  const handleToggle = () => {
    setFeedbackOpen((prev) => !prev);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = noteText.trim().slice(0, 1000);
    if (!trimmed) return;

    const cleanBrand = String(brandName || 'المتجر').trim().slice(0, 80);
    const cleanContact = contactInfo.trim().slice(0, 120);

    const formatted =
      `ملاحظة للإدارة (${cleanBrand} - أونلاين):\n` +
      `${trimmed}` +
      (cleanContact ? `\nبيانات التواصل: ${cleanContact}` : '');

    const whatsappUrl = buildWhatsAppLink(whatsappNumber, formatted);

    if (whatsappUrl) {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      setPendingNote('');
      setNoteText('');
      setContactInfo('');
      setFeedbackOpen(false);
      onShowToast('تم فتح واتساب لإرسال ملاحظتك للإدارة');
    } else {
      setPendingNote(formatted);
      onShowToast('رقم واتساب غير مضبوط؛ يمكنك نسخ نص الملاحظة وإرساله يدوياً');
    }
  };

  const handleCopyPendingNote = async () => {
    if (!pendingNote) return;
    const copied = await copyToClipboard(pendingNote);
    onShowToast(
      copied ? 'تم نسخ نص الملاحظة إلى الحافظة' : 'تعذر النسخ تلقائياً، انسخ النص يدوياً'
    );
  };

  return (
    <section aria-label="ملاحظة خاصة للإدارة" className="pt-1">
      <div className="rounded-2xl bg-stone-50/90 border border-stone-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-right py-4">
            <h2 className="text-sm font-bold text-stone-800">
              عندك ملاحظة أو اقتراح خاص للإدارة؟
            </h2>
            <p className="text-xs text-stone-500">
              اكتبها هنا وهتوصلنا مباشرة لتحسين تجربتك الأونلاين
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggle}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-xs font-bold text-stone-800 transition shrink-0 cursor-pointer"
          >
            {feedbackOpen ? 'إغلاق' : 'اكتب ملاحظة'}
          </button>
        </div>

        {feedbackOpen && (
          <form onSubmit={handleSubmit} className="space-y-2.5 pt-1">
            <textarea
              rows={3}
              maxLength={1000}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="اكتب ملاحظتك أو اقتراحك بكل وضوح..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              required
            />
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                maxLength={120}
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="الاسم أو رقم الموبايل (اختياري)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-xs sm:text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white text-xs sm:text-sm font-bold transition active:scale-[0.99] shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال عبر واتساب</span>
              </button>
            </div>
          </form>
        )}

        {pendingNote && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-stone-800 text-xs space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-amber-900">
                رقم واتساب غير متاح حالياً — نص الملاحظة جاهز للنسخ:
              </span>
              <button
                type="button"
                onClick={handleCopyPendingNote}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 font-bold hover:bg-amber-100 transition shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ النص</span>
              </button>
            </div>
            <p className="whitespace-pre-line text-stone-700 bg-white/80 p-2.5 rounded-lg border border-amber-100">
              {pendingNote}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}