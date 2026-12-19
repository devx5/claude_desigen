import { useState } from 'react';
import { NEWSLETTER_ENDPOINT_READY, subscribeToMessages } from '../services/newsletter';
import { getErrorMessage } from '../lib/api';
import { track } from '../lib/analytics';

// "رسائل مكه" signup in the footer: offers and new products on WhatsApp.
export default function NewsletterForm({ id = 'mekka-messages' }) {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(null); // null | 'server' | 'whatsapp'
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    setError('');
    const waWindow = NEWSLETTER_ENDPOINT_READY ? null : window.open('', '_blank');
    setSending(true);
    try {
      const result = await subscribeToMessages(phone);
      if (result.channel === 'whatsapp') {
        if (waWindow) {
          waWindow.opener = null;
          waWindow.location.href = result.url;
        } else {
          window.location.href = result.url;
        }
      }
      track('generate_lead', { lead_source: 'mekka_messages' });
      setDone(result.channel);
      setPhone('');
    } catch (err) {
      waWindow?.close();
      setError(err?.response ? getErrorMessage(err) : err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div id={id} className="scroll-mt-28 rounded-xl border border-slate-700/60 bg-night-soft p-4">
      <p className="text-white font-bold text-sm">رسائل مكه</p>
      <p className="text-slate-400 text-[11px] mt-1 leading-relaxed">
        العروض والمنتجات الجديدة توصلك على واتساب أول بأول، وتقدري توقفيها في أي وقت.
      </p>

      {done ? (
        <p role="status" className="text-emerald-400 text-xs font-semibold mt-3">
          {done === 'server'
            ? 'تم اشتراكك في رسائل مكه 💗'
            : 'اتفتحلك واتساب والرسالة جاهزة، دوسي إرسال عشان نضيفك.'}
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex gap-2 mt-3">
          <label htmlFor={`${id}-phone`} className="sr-only">رقم الموبايل</label>
          <input
            id={`${id}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            placeholder="رقم موبايلك 01xxxxxxxxx"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (error) setError('');
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className="flex-1 min-w-0 rounded-lg bg-night border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500 text-right focus:outline-none focus:border-accent-600"
          />
          <button
            type="submit"
            disabled={sending}
            className="bg-accent-600 hover:bg-accent-700 text-white text-xs font-bold px-4 rounded-lg transition cursor-pointer disabled:opacity-60"
          >
            {sending ? '...' : 'اشتركي'}
          </button>
        </form>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-red-400 text-[11px] font-semibold mt-2">
          {error}
        </p>
      )}
    </div>
  );
}
