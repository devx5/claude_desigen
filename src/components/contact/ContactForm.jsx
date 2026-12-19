import { useState } from 'react';
import { CheckCircle2, Mail, Smartphone } from 'lucide-react';
import {
  CONTACT_ENDPOINT_READY,
  CONTACT_SUBJECTS,
  sendContactMessage,
  validateContact,
} from '../../services/contact';
import { getErrorMessage } from '../../lib/api';
import { track } from '../../lib/analytics';

// How the customer wants to be reached; only the matching field is shown and sent
const CONTACT_METHODS = [
  { value: 'phone', label: 'موبايل', Icon: Smartphone },
  { value: 'email', label: 'إيميل', Icon: Mail },
];

const INITIAL_FORM = {
  method: 'phone',
  name: '',
  email: '',
  phone: '',
  subject: CONTACT_SUBJECTS[0],
  message: '',
};

const inputClass = (hasError) =>
  `w-full px-4 py-3 rounded-xl border focus:outline-none text-xs sm:text-sm text-right ${
    hasError ? 'border-red-400 focus:border-red-500' : 'border-pink-400 focus:border-pink-700'
  }`;

function FieldError({ id, text }) {
  if (!text) return null;
  return (
    <p id={id} role="alert" className="text-[11px] font-semibold text-red-500 mt-1 text-right">
      {text}
    </p>
  );
}

export default function ContactForm() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  // null | 'server' (saved on our side) | 'whatsapp' (opened on WhatsApp, ready to send)
  const [sentVia, setSentVia] = useState(null);
  const [sentMethod, setSentMethod] = useState('phone');

  // Switching clears the other field, so nothing she changed her mind about is sent
  const chooseMethod = (method) => {
    if (method === formData.method) return;
    setFormData((prev) => ({ ...prev, method, phone: '', email: '' }));
    setErrors((prev) => ({ ...prev, phone: undefined, email: undefined }));
  };

  const update = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;

    const { values, errors: found } = validateContact(formData);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    // Open the WhatsApp window inside the click, or the browser blocks it as a popup
    const waWindow = CONTACT_ENDPOINT_READY ? null : window.open('', '_blank');
    setSending(true);
    try {
      const result = await sendContactMessage(values);
      if (result.channel === 'whatsapp') {
        if (waWindow) {
          waWindow.opener = null;
          waWindow.location.href = result.url;
        } else {
          window.location.href = result.url;
        }
      }
      track('generate_lead', { lead_source: 'contact_form', subject: values.subject });
      setSentVia(result.channel);
      setSentMethod(values.contact_method);
      setFormData(INITIAL_FORM);
    } catch (err) {
      waWindow?.close();
      setErrors({ submit: getErrorMessage(err, 'مقدرناش نبعت رسالتك، حاولي تاني') });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="py-12 bg-gradient-to-b from-brand-light to-brand-500">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white/90 rounded-3xl p-8 shadow-sm border border-slate-100">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-extrabold text-slate-800 pb-3">
              أرسلي لنا رسالة مباشرة
            </h2>
            <p className="text-xs text-slate-500 mt-1 pb-2">
              املي البيانات التالية وسنقوم بالرد عليكِ في أسرع وقت
            </p>
          </div>

          {sentVia ? (
            <div role="status" className="text-center py-6">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto mb-4" aria-hidden="true" />
              {sentVia === 'server' ? (
                <>
                  <p className="text-lg font-bold text-slate-800">وصلتنا رسالتك</p>
                  <p className="text-sm text-slate-500 mt-2">فريقنا هيرد عليكِ {sentMethod === 'email' ? 'على إيميلك' : 'على رقم موبايلك'} في أقرب وقت.</p>
                </>
              ) : (
                <>
                  <p className="text-lg font-bold text-slate-800">رسالتك جاهزة على واتساب</p>
                  <p className="text-sm text-slate-500 mt-2">
                    اتفتحلك واتساب والرسالة مكتوبة، دوسي «إرسال» هناك عشان توصلنا.
                  </p>
                </>
              )}
              <button
                type="button"
                onClick={() => setSentVia(null)}
                className="mt-6 text-sm font-bold text-pink-600 hover:text-pink-700 underline cursor-pointer"
              >
                إرسال رسالة تانية
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700 mb-1 text-right" style={{ margin: '9px' }}>
                  الاسم بالكامل
                </label>
                <input
                  id="contact-name"
                  type="text"
                  maxLength={100}
                  autoComplete="name"
                  required
                  placeholder="مثال: سارة محمد"
                  value={formData.name}
                  onChange={update('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                  className={inputClass(errors.name)}
                />
                <FieldError id="contact-name-error" text={errors.name} />
              </div>

              <fieldset>
                <legend className="block text-xs font-bold text-slate-700 text-right" style={{ margin: '9px' }}>
                  نرد عليكي إزاي؟
                </legend>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
                  {CONTACT_METHODS.map(({ value, label, Icon }) => {
                    const active = formData.method === value;
                    return (
                      <label
                        key={value}
                        className={`flex items-center justify-center gap-2 min-h-11 rounded-lg text-sm font-bold cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pink-400 ${
                          active ? 'bg-pink-600 text-white shadow-sm' : 'text-slate-600 hover:bg-white'
                        }`}
                      >
                        <input
                          type="radio"
                          name="contact-method"
                          value={value}
                          checked={active}
                          onChange={() => chooseMethod(value)}
                          className="sr-only"
                        />
                        <Icon className="w-4 h-4" aria-hidden="true" />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {formData.method === 'phone' ? (
                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-bold text-slate-700 mb-1 text-right" style={{ margin: '9px' }}>
                    رقم الموبايل
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    inputMode="tel"
                    maxLength={25}
                    autoComplete="tel"
                    required
                    placeholder="01000000000"
                    value={formData.phone}
                    onChange={update('phone')}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                    className={inputClass(errors.phone)}
                  />
                  <FieldError id="contact-phone-error" text={errors.phone} />
                </div>
              ) : (
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-bold text-slate-700 mb-1 text-right" style={{ margin: '9px' }}>
                    البريد الإلكتروني
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    maxLength={120}
                    autoComplete="email"
                    required
                    dir="ltr"
                    placeholder="example@mail.com"
                    value={formData.email}
                    onChange={update('email')}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    className={inputClass(errors.email)}
                  />
                  <FieldError id="contact-email-error" text={errors.email} />
                </div>
              )}
              <div>
                <label htmlFor="contact-subject" className="block text-xs font-bold text-slate-700 text-right p-0" style={{ margin: '15px' }}>
                  سبب التواصل
                </label>
                <select
                  id="contact-subject"
                  value={formData.subject}
                  onChange={update('subject')}
                  className={`${inputClass(false)} bg-white/20`}
                >
                  {CONTACT_SUBJECTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700 text-right" style={{ margin: '15px' }}>
                  الرسالة
                </label>
                <textarea
                  id="contact-message"
                  rows="4"
                  maxLength={2000}
                  required
                  placeholder="اكتبي تفاصيل استفساركِ هنا..."
                  value={formData.message}
                  onChange={update('message')}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                  className={inputClass(errors.message)}
                ></textarea>
                <FieldError id="contact-message-error" text={errors.message} />
              </div>

              {errors.submit && (
                <p role="alert" className="text-xs font-semibold text-red-500 text-center">{errors.submit}</p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="w-full py-3.5 bg-pink-600 hover:bg-pink-700 text-white font-bold rounded-xl transition duration-300 shadow-md text-sm cursor-pointer disabled:opacity-60"
                style={{ marginTop: '1rem' }}
              >
                {sending ? 'جاري الإرسال...' : CONTACT_ENDPOINT_READY ? 'إرسال الرسالة الآن 🚀' : 'إرسال الرسالة عبر واتساب 🚀'}
              </button>
              {!CONTACT_ENDPOINT_READY && (
                <p className="text-[11px] text-slate-500 text-center">
                  هيتفتحلك واتساب والرسالة مكتوبة جاهزة، بس دوسي إرسال.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
