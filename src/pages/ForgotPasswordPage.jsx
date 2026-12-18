import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Smartphone, Mail, CheckCircle2 } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import OtpStep from '../components/auth/OtpStep';
import { Field, PasswordField, PhoneField, PasswordStrength, MethodTabs, SubmitButton, FormAlert, AuthUnavailable, PreviewBanner } from '../components/auth/AuthFields';
import { useAuthAction, AUTH_PREVIEW } from '../hooks/useAuthAction';
import { forgotPassword, resetPassword } from '../services/auth';
import { normalizeEgyptPhone, normalizeEmail, phoneError, emailError, passwordValid, formatPhone, maskEmail } from '../lib/authValidation';

const METHODS = [
  { value: 'email', label: 'البريد الإلكتروني', icon: Mail },
  { value: 'phone', label: 'رقم الموبايل', icon: Smartphone },
];

export default function ForgotPasswordPage() {
  const { loading, error, setError, unavailable, run } = useAuthAction();
  const [method, setMethod] = useState('email');
  const [step, setStep] = useState('details'); // details -> code -> done
  const [form, setForm] = useState({ email: '', phone: '', password: '', password_confirmation: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (fieldErrors[k]) setFieldErrors((fe) => ({ ...fe, [k]: '' }));
  };

  const identity = method === 'email' ? { email: normalizeEmail(form.email) } : { phone: normalizeEgyptPhone(form.phone) };

  // The server answers the same whether the account exists or not, so we never say "not found"
  const request = () => run(async () => { await forgotPassword(identity); setStep('code'); }, { context: method, preview: () => setStep('code') });

  const onSubmit = (e) => {
    e.preventDefault();
    const err = method === 'email' ? emailError(form.email) : phoneError(form.phone);
    if (err) return setFieldErrors({ [method]: err });
    request();
  };

  const pwOk = passwordValid(form.password) && form.password === form.password_confirmation;

  const reset = (otp_code) =>
    run(async () => {
      await resetPassword({ ...identity, otp_code, password: form.password, password_confirmation: form.password_confirmation });
      setStep('done');
    }, { context: 'phone' });

  if (step === 'done') {
    return (
      <AuthLayout seoTitle="استعادة كلمة المرور" title="تم تغيير كلمة المرور">
        <div className="text-center py-6">
          <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" aria-hidden="true" />
          <p className="text-sm text-gray-600 mb-6">تقدر تسجل دخولك دلوقتي بكلمة المرور الجديدة.</p>
          <Link to="/login" className="inline-flex h-12 items-center justify-center px-8 rounded-xl bg-accent-600 hover:bg-accent-700 text-white font-bold">
            تسجيل الدخول
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      seoTitle="استعادة كلمة المرور"
      title={step === 'code' ? 'اختار كلمة مرور جديدة' : 'نسيت كلمة المرور؟'}
      subtitle={step === 'code' ? 'اكتب الكود اللي وصلك وكلمة المرور الجديدة.' : 'اكتب بريدك أو رقمك وهنبعتلك كود تغيّر بيه كلمة المرور.'}
      footer={step === 'details' && <Link to="/login" className="font-bold text-accent-600 hover:underline">رجوع لتسجيل الدخول</Link>}
    >
      {AUTH_PREVIEW && <PreviewBanner />}
      {unavailable && <AuthUnavailable />}

      {step === 'code' ? (
        <OtpStep
          target={method === 'email' ? maskEmail(identity.email) : formatPhone(identity.phone)}
          channel={method === 'email' ? 'email' : 'whatsapp'}
          loading={loading}
          error={error}
          canSubmit={pwOk}
          onBack={() => { setStep('details'); setError(''); }}
          onResend={request}
          onSubmit={reset}
          submitLabel="حفظ كلمة المرور الجديدة"
        >
          <div className="space-y-4 mb-6">
            <div>
              <PasswordField label="كلمة المرور الجديدة" name="password" autoComplete="new-password" maxLength={72} value={form.password} onChange={set('password')} />
              <PasswordStrength value={form.password} />
            </div>
            <PasswordField label="تأكيد كلمة المرور" name="password_confirmation" autoComplete="new-password" maxLength={72}
              value={form.password_confirmation} onChange={set('password_confirmation')}
              error={form.password_confirmation && form.password_confirmation !== form.password ? 'كلمتين المرور مش زي بعض.' : ''} />
          </div>
        </OtpStep>
      ) : (
        <>
          <MethodTabs value={method} onChange={(m) => { setMethod(m); setFieldErrors({}); setError(''); }} options={METHODS} />
          <FormAlert>{error}</FormAlert>
          <form onSubmit={onSubmit} noValidate className="space-y-5">
            {method === 'email' ? (
              <Field label="البريد الإلكتروني" name="email" type="email" dir="ltr" autoComplete="email" maxLength={255}
                placeholder="name@example.com" icon={Mail} value={form.email} onChange={set('email')} error={fieldErrors.email} autoFocus />
            ) : (
              <PhoneField label="رقم الموبايل" name="phone" value={form.phone} onChange={set('phone')} error={fieldErrors.phone} autoFocus />
            )}
            <SubmitButton loading={loading}>ابعتلي الكود</SubmitButton>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
