import { useEffect, useState } from 'react';
import { ArrowRight, MessageCircle, Smartphone, Mail } from 'lucide-react';
import { OtpInput, SubmitButton, FormAlert } from './AuthFields';
import { useCountdown } from '../../hooks/useCountdown';

const RESEND_AFTER = 60;

/**
 * "We sent you a code" step.
 * target: what the code went to (masked email or formatted phone)
 * channel: 'whatsapp' | 'sms' | 'email'
 * onResend(channel) -> Promise, onSubmit(code) -> Promise
 * children: extra fields shown under the code (e.g. new password on reset)
 */
export default function OtpStep({ target, channel, onResend, onSubmit, onBack, submitLabel, loading, error, children, canSubmit = true }) {
  const [code, setCode] = useState('');
  const [left, start] = useCountdown();
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    start(RESEND_AFTER);
  }, [start]);

  const resend = async (via) => {
    setResending(true);
    setNotice('');
    try {
      await onResend(via);
      setCode('');
      start(RESEND_AFTER);
      setNotice(via === 'sms' ? 'بعتنا كود جديد في رسالة SMS.' : via === 'email' ? 'بعتنا كود جديد على بريدك.' : 'بعتنا كود جديد على واتساب.');
    } finally {
      setResending(false);
    }
  };

  const submit = (e) => {
    e?.preventDefault();
    if (code.length === 6 && canSubmit) onSubmit(code);
  };

  const ChannelIcon = channel === 'email' ? Mail : channel === 'sms' ? Smartphone : MessageCircle;
  const where = channel === 'email' ? 'على بريدك' : channel === 'sms' ? 'في رسالة SMS على' : 'على واتساب للرقم';

  return (
    <form onSubmit={submit} noValidate>
      <button type="button" onClick={onBack} className="flex items-center gap-1 text-sm font-bold text-gray-500 hover:text-accent-600 mb-5">
        <ArrowRight className="w-4 h-4" aria-hidden="true" /> رجوع
      </button>

      <div className="flex items-center gap-3 rounded-2xl bg-brand-50 border border-brand-100 p-4 mb-6">
        <span className="w-11 h-11 rounded-full bg-white text-brand-600 flex items-center justify-center shadow-sm shrink-0">
          <ChannelIcon className="w-5 h-5" aria-hidden="true" />
        </span>
        <p className="text-sm text-gray-700 leading-relaxed">
          بعتنا كود من 6 أرقام {where}{' '}
          <span className="font-extrabold text-gray-900 tabular-nums" dir="ltr">{target}</span>
        </p>
      </div>

      <FormAlert>{error}</FormAlert>
      <FormAlert type="success">{notice}</FormAlert>

      <OtpInput value={code} onChange={setCode} onComplete={(c) => !children && canSubmit && onSubmit(c)} error={error} disabled={loading} />

      <div className="text-center text-sm mt-4 mb-6 min-h-6">
        {left > 0 ? (
          <span className="text-gray-500">
            ممكن تطلب كود جديد بعد <span className="font-bold tabular-nums">{left}</span> ثانية
          </span>
        ) : channel === 'email' ? (
          <button type="button" disabled={resending} onClick={() => resend('email')} className="font-bold text-accent-600 hover:underline disabled:opacity-50">
            ابعت الكود تاني
          </button>
        ) : (
          <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <span className="text-gray-500">موصلكش الكود؟</span>
            <button type="button" disabled={resending} onClick={() => resend('whatsapp')} className="font-bold text-accent-600 hover:underline disabled:opacity-50">
              ابعته تاني على واتساب
            </button>
            <button type="button" disabled={resending} onClick={() => resend('sms')} className="font-bold text-brand-700 hover:underline disabled:opacity-50">
              ابعته SMS
            </button>
          </span>
        )}
      </div>

      {children}

      <SubmitButton loading={loading} disabled={code.length !== 6 || !canSubmit}>
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
