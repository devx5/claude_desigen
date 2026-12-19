import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { useAccount } from './accountContext';
import { SectionHeader, Panel, InfoRow, GhostButton } from '../../components/account/AccountUi';
import { Field, PhoneField, SubmitButton, FormAlert } from '../../components/auth/AuthFields';
import OtpStep from '../../components/auth/OtpStep';
import { getErrorMessage } from '../../lib/api';
import { formatPhone, maskEmail } from '../../lib/authValidation';
import { BIRTH_YEAR_MIN, birthYearMax, validateProfile, validateContactValue, updateProfile, requestContactChange, confirmContactChange } from '../../services/account';

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const selectClass =
  'w-full h-12 rounded-xl border bg-white px-3 text-[15px] text-gray-900 outline-none transition focus:ring-4 border-gray-200 focus:border-accent-500 focus:ring-accent-100';

function PersonalForm({ account, onSaved }) {
  const [form, setForm] = useState({
    name: account.name,
    birthDay: account.birthday?.day ?? '',
    birthMonth: account.birthday?.month ?? '',
    birthYear: account.birthday?.year ?? '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setMessage({ type: '', text: '' });
  };

  const submit = async (e) => {
    e.preventDefault();
    const { values, errors: found } = validateProfile(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      onSaved(await updateProfile(values));
      setMessage({ type: 'success', text: 'اتحفظت بياناتك.' });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, 'مقدرناش نحفظ، حاولي تاني') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <FormAlert type={message.type || 'error'}>{message.text}</FormAlert>
      <Field label="الاسم بالكامل" autoComplete="name" maxLength={80} value={form.name} onChange={set('name')} error={errors.name} />

      <fieldset>
        <legend className="block text-sm font-bold text-gray-700 mb-1.5">
          عيد ميلادك <span className="font-normal text-gray-400">(اختياري)</span>
        </legend>
        <div className="grid grid-cols-3 gap-3 max-w-md">
          <select aria-label="اليوم" value={form.birthDay} onChange={set('birthDay')} className={selectClass}>
            <option value="">اليوم</option>
            {Array.from({ length: 31 }, (_, i) => (
              <option key={i + 1} value={i + 1}>{i + 1}</option>
            ))}
          </select>
          <select aria-label="الشهر" value={form.birthMonth} onChange={set('birthMonth')} className={selectClass}>
            <option value="">الشهر</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select aria-label="السنة" value={form.birthYear} onChange={set('birthYear')} className={selectClass}>
            <option value="">السنة</option>
            {Array.from({ length: birthYearMax() - BIRTH_YEAR_MIN + 1 }, (_, i) => birthYearMax() - i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <p className={`mt-1.5 text-xs ${errors.birthday ? 'font-semibold text-red-600' : 'text-gray-500'}`} role={errors.birthday ? 'alert' : undefined}>
          {errors.birthday || 'عشان نبعتلك هدية في عيد ميلادك. السنة اختيارية.'}
        </p>
      </fieldset>

      <div className="max-w-xs">
        <SubmitButton loading={saving}>حفظ التغييرات</SubmitButton>
      </div>
    </form>
  );
}

/** Change the phone or email: new value -> 6-digit code sent to it -> saved */
function ContactChange({ type, onDone, onCancel }) {
  const [value, setValue] = useState('');
  const [clean, setClean] = useState('');
  const [step, setStep] = useState('value');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const send = async (e) => {
    e?.preventDefault();
    const check = validateContactValue(type, value);
    if (check.error) {
      setError(check.error);
      return;
    }
    setError('');
    setLoading(true);
    try {
      await requestContactChange(type, check.value);
      setClean(check.value);
      setStep('code');
    } catch (err) {
      setError(getErrorMessage(err, 'مقدرناش نبعت الكود، حاولي تاني'));
    } finally {
      setLoading(false);
    }
  };

  const confirm = async (code) => {
    setError('');
    setLoading(true);
    try {
      onDone(await confirmContactChange(type, clean, code));
    } catch (err) {
      setError(getErrorMessage(err, 'الكود مش صحيح'));
      setLoading(false);
    }
  };

  if (step === 'code') {
    return (
      <div className="mt-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
        <OtpStep
          target={type === 'phone' ? formatPhone(clean) : maskEmail(clean)}
          channel={type === 'phone' ? 'whatsapp' : 'email'}
          onResend={() => requestContactChange(type, clean)}
          onSubmit={confirm}
          onBack={() => setStep('value')}
          submitLabel="تأكيد"
          loading={loading}
          error={error}
        />
      </div>
    );
  }

  return (
    <form onSubmit={send} noValidate className="mt-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-4 space-y-3">
      {type === 'phone' ? (
        <PhoneField label="رقم الموبايل الجديد" value={value} onChange={(e) => setValue(e.target.value)} error={error} autoFocus />
      ) : (
        <Field label="البريد الإلكتروني الجديد" type="email" dir="ltr" autoComplete="email" maxLength={120} value={value} onChange={(e) => setValue(e.target.value)} error={error} autoFocus />
      )}
      <p className="text-xs text-gray-500">هنبعت كود تأكيد {type === 'phone' ? 'على واتساب للرقم الجديد' : 'على الإيميل الجديد'}، والتغيير بيتحفظ بعد ما تكتبيه.</p>
      <div className="flex flex-wrap gap-2">
        <div className="w-44"><SubmitButton loading={loading}>ابعتي الكود</SubmitButton></div>
        <GhostButton onClick={onCancel}>إلغاء</GhostButton>
      </div>
    </form>
  );
}

function Verified({ ok }) {
  if (!ok) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 mr-2">
      <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" /> متأكد
    </span>
  );
}

export default function AccountProfile() {
  const { account, updateAccount } = useAccount();
  const [changing, setChanging] = useState(null);
  const [notice, setNotice] = useState('');

  const contactDone = (me) => {
    updateAccount(me);
    setNotice(changing === 'phone' ? 'اتغير رقم موبايلك.' : 'اتحفظ بريدك الإلكتروني.');
    setChanging(null);
  };

  const startChange = (type) => {
    setNotice('');
    setChanging(type);
  };

  return (
    <div className="space-y-5">
      <SectionHeader title="بياناتي" description="اسمك وبيانات التواصل اللي بتدخلي بيها." />

      <Panel title="البيانات الشخصية" titleId="personal-title">
        <PersonalForm account={account} onSaved={updateAccount} />
      </Panel>

      <Panel title="الموبايل والإيميل" titleId="contact-title" description="بيتستخدموا في تسجيل الدخول وفي التواصل معاكي بخصوص طلباتك. أي تغيير بيحتاج كود تأكيد.">
        <FormAlert type="success">{notice}</FormAlert>
        <div>
          <InfoRow
            label="رقم الموبايل"
            action={changing !== 'phone' && <GhostButton onClick={() => startChange('phone')}>{account.phone ? 'تغيير' : 'إضافة'}</GhostButton>}
          >
            {account.phone ? (
              <>
                <span dir="ltr" className="tabular-nums">{formatPhone(account.phone)}</span>
                <Verified ok={account.phoneVerified} />
              </>
            ) : (
              <span className="text-gray-400">مش مضاف</span>
            )}
          </InfoRow>
          {changing === 'phone' && <ContactChange type="phone" onDone={contactDone} onCancel={() => setChanging(null)} />}

          <InfoRow
            label="البريد الإلكتروني"
            action={changing !== 'email' && <GhostButton onClick={() => startChange('email')}>{account.email ? 'تغيير' : 'إضافة'}</GhostButton>}
          >
            {account.email ? (
              <>
                <span dir="ltr">{account.email}</span>
                <Verified ok={account.emailVerified} />
              </>
            ) : (
              <span className="text-gray-400">مش مضاف</span>
            )}
          </InfoRow>
          {changing === 'email' && <ContactChange type="email" onDone={contactDone} onCancel={() => setChanging(null)} />}
        </div>
      </Panel>
    </div>
  );
}
