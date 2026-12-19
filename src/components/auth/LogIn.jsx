import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Smartphone, Mail, ShoppingBag } from 'lucide-react';
import AuthLayout from './AuthLayout';
import OtpStep from './OtpStep';
import { Field, PasswordField, PhoneField, MethodTabs, SubmitButton, FormAlert, AuthUnavailable, PreviewBanner } from './AuthFields';
import { useAuth } from '../../context/authContextValue';
import { useAuthAction, AUTH_PREVIEW } from '../../hooks/useAuthAction';
import { sendOtp, loginWithPhone, loginWithEmail } from '../../services/auth';
import { normalizeEgyptPhone, normalizeEmail, phoneError, emailError, formatPhone } from '../../lib/authValidation';
import { track } from '../../lib/analytics';

const METHODS = [
  { value: 'phone', label: 'رقم الموبايل', icon: Smartphone },
  { value: 'email', label: 'البريد الإلكتروني', icon: Mail },
];

export default function Login() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, setError, unavailable, run } = useAuthAction();

  const [method, setMethod] = useState('phone');
  const [step, setStep] = useState('details');
  const [channel, setChannel] = useState('whatsapp');
  const [form, setForm] = useState({ phone: '', email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  // Only same-site paths, never a full URL from the address bar (open redirect)
  const from = typeof location.state?.from === 'string' && location.state.from.startsWith('/') ? location.state.from : '/';
  if (user) return <Navigate to={from} replace />;

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (fieldErrors[k]) setFieldErrors((fe) => ({ ...fe, [k]: '' }));
  };

  const done = (u) => {
    track('login', { method });
    setUser(u);
    navigate(from, { replace: true });
  };

  const switchMethod = (m) => {
    setMethod(m);
    setStep('details');
    setError('');
    setFieldErrors({});
  };

  const phone = normalizeEgyptPhone(form.phone);

  const requestCode = (via = 'whatsapp') =>
    run(
      async () => {
        await sendOtp({ purpose: 'login', phone, channel: via });
        setChannel(via);
        setStep('code');
      },
      { context: 'phone', preview: () => { setChannel(via); setStep('code'); } }
    );

  const onPhoneSubmit = (e) => {
    e.preventDefault();
    const err = phoneError(form.phone);
    if (err) return setFieldErrors({ phone: err });
    requestCode('whatsapp');
  };

  const onEmailSubmit = (e) => {
    e.preventDefault();
    const errs = { email: emailError(form.email), password: form.password ? '' : 'اكتب كلمة المرور.' };
    setFieldErrors(errs);
    if (errs.email || errs.password) return;
    run(async () => done(await loginWithEmail(normalizeEmail(form.email), form.password)), { context: 'email' });
  };

  const footer = (
    <>
      <p>
        أول مرة في مكه ستور؟{' '}
        <Link to="/register" state={location.state} className="font-bold text-accent-600 hover:underline">
          اعمل حساب جديد
        </Link>
      </p>
      <Link to="/cart" className="inline-flex items-center gap-1.5 mt-3 text-xs font-bold text-gray-500 hover:text-gray-800">
        <ShoppingBag className="w-4 h-4" aria-hidden="true" /> أو كمّل الشراء كزائر من غير حساب
      </Link>
    </>
  );

  return (
    <AuthLayout
      seoTitle="تسجيل الدخول"
      title={step === 'code' ? 'اكتب كود التحقق' : 'أهلًا بيك تاني 👋'}
      subtitle={step === 'code' ? 'خطوة واحدة وتدخل حسابك.' : 'سجّل دخولك عشان تتابع طلباتك والمفضلة بتاعتك.'}
      footer={step === 'details' && footer}
    >
      {AUTH_PREVIEW && <PreviewBanner />}
      {unavailable && <AuthUnavailable />}

      {step === 'code' ? (
        <OtpStep
          target={formatPhone(phone)}
          channel={channel}
          loading={loading}
          error={error}
          onBack={() => { setStep('details'); setError(''); }}
          onResend={requestCode}
          onSubmit={(code) => run(async () => done(await loginWithPhone(phone, code)), { context: 'phone' })}
          submitLabel="تسجيل الدخول"
        />
      ) : (
        <>
          <MethodTabs value={method} onChange={switchMethod} options={METHODS} />
          <FormAlert>{error}</FormAlert>

          {method === 'phone' ? (
            <form onSubmit={onPhoneSubmit} noValidate className="space-y-5">
              <PhoneField label="رقم الموبايل" name="phone" value={form.phone} onChange={set('phone')} error={fieldErrors.phone} autoFocus
                hint="هنبعتلك كود دخول على واتساب. مش محتاج كلمة مرور." />
              <SubmitButton loading={loading}>ابعتلي الكود</SubmitButton>
            </form>
          ) : (
            <form onSubmit={onEmailSubmit} noValidate className="space-y-5">
              <Field label="البريد الإلكتروني" name="email" type="email" dir="ltr" autoComplete="email" maxLength={255}
                placeholder="name@example.com" icon={Mail} value={form.email} onChange={set('email')} error={fieldErrors.email} autoFocus />
              <div>
                <PasswordField label="كلمة المرور" name="password" autoComplete="current-password" maxLength={72}
                  value={form.password} onChange={set('password')} error={fieldErrors.password} />
                <Link to="/forgot-password" className="inline-block mt-2 text-xs font-bold text-accent-600 hover:underline">
                  نسيت كلمة المرور؟
                </Link>
              </div>
              <SubmitButton loading={loading}>تسجيل الدخول</SubmitButton>
            </form>
          )}
        </>
      )}
    </AuthLayout>
  );
}
