import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Smartphone, Mail, User } from 'lucide-react';
import AuthLayout from './AuthLayout';
import OtpStep from './OtpStep';
import { Field, PasswordField, PhoneField, PasswordStrength, MethodTabs, SubmitButton, FormAlert, AuthUnavailable, PreviewBanner } from './AuthFields';
import { useAuth } from '../../context/authContextValue';
import { useAuthAction, AUTH_PREVIEW } from '../../hooks/useAuthAction';
import { sendOtp, register } from '../../services/auth';
import {
  normalizeEgyptPhone, normalizeEmail, phoneError, emailError, validateName, passwordValid, formatPhone, maskEmail,
} from '../../lib/authValidation';
import { track } from '../../lib/analytics';

const METHODS = [
  { value: 'phone', label: 'رقم الموبايل', icon: Smartphone },
  { value: 'email', label: 'البريد الإلكتروني', icon: Mail },
];

export default function Register() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, setError, unavailable, run } = useAuthAction();

  const [method, setMethod] = useState('phone');
  const [step, setStep] = useState('details');
  const [channel, setChannel] = useState('whatsapp');
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', password_confirmation: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  const from = typeof location.state?.from === 'string' && location.state.from.startsWith('/') ? location.state.from : '/';
  if (user) return <Navigate to={from} replace />;

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (fieldErrors[k]) setFieldErrors((fe) => ({ ...fe, [k]: '' }));
  };

  const switchMethod = (m) => {
    setMethod(m);
    setStep('details');
    setError('');
    setFieldErrors({});
  };

  const name = form.name.replace(/\s+/g, ' ').trim();
  const phone = normalizeEgyptPhone(form.phone);
  const email = normalizeEmail(form.email);

  const validate = () => {
    const errs = { name: validateName(form.name) };
    if (method === 'phone') errs.phone = phoneError(form.phone);
    else {
      errs.email = emailError(form.email);
      errs.password = passwordValid(form.password) ? '' : 'كلمة المرور لازم تكون 8 حروف على الأقل وفيها حروف وأرقام.';
      errs.password_confirmation = form.password_confirmation === form.password ? '' : 'كلمتين المرور مش زي بعض.';
    }
    setFieldErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const requestCode = (via) => {
    const target = method === 'phone' ? { phone, channel: via } : { email };
    const next = () => {
      setChannel(method === 'phone' ? via : 'email');
      setStep('code');
    };
    return run(async () => {
      await sendOtp({ purpose: 'register', ...target });
      next();
    }, { context: method, preview: next });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (validate()) requestCode('whatsapp');
  };

  const create = (otp_code) =>
    run(async () => {
      const payload =
        method === 'phone'
          ? { name, phone, otp_code }
          : { name, email, password: form.password, password_confirmation: form.password_confirmation, otp_code };
      setUser(await register(payload));
      track('sign_up', { method });
      navigate(from, { replace: true });
    }, { context: 'phone' });

  return (
    <AuthLayout
      seoTitle="إنشاء حساب"
      title={step === 'code' ? 'أكّد حسابك' : 'اعمل حسابك في دقيقة'}
      subtitle={step === 'code' ? 'اكتب الكود وحسابك هيبقى جاهز.' : 'حساب واحد لطلباتك والمفضلة والعروض الخاصة.'}
      footer={
        step === 'details' && (
          <p>
            عندك حساب بالفعل؟{' '}
            <Link to="/login" state={location.state} className="font-bold text-accent-600 hover:underline">
              سجّل دخول
            </Link>
          </p>
        )
      }
    >
      {AUTH_PREVIEW && <PreviewBanner />}
      {unavailable && <AuthUnavailable />}

      {step === 'code' ? (
        <OtpStep
          target={method === 'phone' ? formatPhone(phone) : maskEmail(email)}
          channel={channel}
          loading={loading}
          error={error}
          onBack={() => { setStep('details'); setError(''); }}
          onResend={requestCode}
          onSubmit={create}
          submitLabel="إنشاء الحساب"
        />
      ) : (
        <>
          <MethodTabs value={method} onChange={switchMethod} options={METHODS} />
          <FormAlert>{error}</FormAlert>

          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <Field label="الاسم" name="name" autoComplete="name" maxLength={100} placeholder="اسمك بالكامل" icon={User}
              value={form.name} onChange={set('name')} error={fieldErrors.name} autoFocus />

            {method === 'phone' ? (
              <PhoneField label="رقم الموبايل" name="phone" value={form.phone} onChange={set('phone')} error={fieldErrors.phone}
                hint="هنبعتلك كود تأكيد على واتساب. هتدخل بعد كده بالرقم من غير كلمة مرور." />
            ) : (
              <>
                <Field label="البريد الإلكتروني" name="email" type="email" dir="ltr" autoComplete="email" maxLength={255}
                  placeholder="name@example.com" icon={Mail} value={form.email} onChange={set('email')} error={fieldErrors.email} />
                <div>
                  <PasswordField label="كلمة المرور" name="password" autoComplete="new-password" maxLength={72}
                    value={form.password} onChange={set('password')} error={fieldErrors.password} />
                  <PasswordStrength value={form.password} />
                </div>
                <PasswordField label="تأكيد كلمة المرور" name="password_confirmation" autoComplete="new-password" maxLength={72}
                  value={form.password_confirmation} onChange={set('password_confirmation')} error={fieldErrors.password_confirmation} />
              </>
            )}

            <SubmitButton loading={loading}>{method === 'phone' ? 'ابعتلي كود التأكيد' : 'كمّل'}</SubmitButton>

            <p className="text-[11px] text-gray-500 text-center leading-relaxed">
              بإنشاء الحساب إنت موافق على{' '}
              <Link to="/returnpolicy" className="font-bold text-gray-700 underline underline-offset-2">سياسة الاستبدال والاسترجاع</Link>{' '}
              وإننا نتواصل معاك بخصوص طلباتك.
            </p>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
