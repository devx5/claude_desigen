import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, MonitorSmartphone, FileDown, Trash2, AlertTriangle } from 'lucide-react';
import { useAccount } from './accountContext';
import { SectionHeader, Panel, GhostButton } from '../../components/account/AccountUi';
import { PasswordField, PasswordStrength, SubmitButton, FormAlert } from '../../components/auth/AuthFields';
import OtpStep from '../../components/auth/OtpStep';
import { getErrorMessage } from '../../lib/api';
import { formatDate } from '../../lib/order';
import { formatPhone, maskEmail } from '../../lib/authValidation';
import {
  DELETION_GRACE_DAYS,
  changePassword,
  validatePasswordChange,
  signOutEverywhere,
  requestDataExport,
  sendDeletionCode,
  scheduleDeletion,
  cancelDeletion,
} from '../../services/account';

function PasswordPanel({ account }) {
  const [form, setForm] = useState({ current: '', password: '', confirmation: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  if (!account.hasPassword) {
    return (
      <Panel title="كلمة السر" titleId="pw-title">
        <p className="text-sm text-gray-600 leading-relaxed">
          حسابك بيدخل برقم الموبايل وكود بيوصلك على واتساب، فمفيش كلمة سر تتسرق أو تتنسي.
        </p>
      </Panel>
    );
  }

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validatePasswordChange(form);
    setErrors(found);
    setMessage({ type: '', text: '' });
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await changePassword(form);
      setForm({ current: '', password: '', confirmation: '' });
      setMessage({ type: 'success', text: 'اتغيرت كلمة السر، واتعمل تسجيل خروج من الأجهزة التانية.' });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, 'مقدرناش نغير كلمة السر، اتأكدي من كلمة السر الحالية') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel title="تغيير كلمة السر" titleId="pw-title">
      <form onSubmit={submit} noValidate className="space-y-4 max-w-md">
        <FormAlert type={message.type || 'error'}>{message.text}</FormAlert>
        <PasswordField label="كلمة السر الحالية" autoComplete="current-password" value={form.current} onChange={set('current')} error={errors.current} />
        <div>
          <PasswordField label="كلمة السر الجديدة" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} />
          <PasswordStrength value={form.password} />
        </div>
        <PasswordField label="تأكيد كلمة السر الجديدة" autoComplete="new-password" value={form.confirmation} onChange={set('confirmation')} error={errors.confirmation} />
        <div className="max-w-xs">
          <SubmitButton loading={saving}>
            <KeyRound className="w-4 h-4" aria-hidden="true" /> تغيير كلمة السر
          </SubmitButton>
        </div>
      </form>
    </Panel>
  );
}

function DevicesPanel({ onSignedOut }) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const go = async () => {
    setLoading(true);
    setError('');
    try {
      await signOutEverywhere();
      onSignedOut();
    } catch (err) {
      setError(getErrorMessage(err, 'حصلت مشكلة، حاولي تاني'));
      setLoading(false);
    }
  };

  return (
    <Panel title="الأجهزة" titleId="devices-title" description="لو دخلتي من جهاز مش بتاعك أو حاسة إن حد دخل حسابك.">
      <FormAlert>{error}</FormAlert>
      {confirming ? (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
          <p className="text-sm font-bold text-amber-900 mb-3">هيتعمل تسجيل خروج من كل الأجهزة، ومنها الجهاز ده. تكملي؟</p>
          <div className="flex gap-2">
            <GhostButton loading={loading} onClick={go}>أيوه، اخرجي من كل الأجهزة</GhostButton>
            <GhostButton onClick={() => setConfirming(false)}>لا</GhostButton>
          </div>
        </div>
      ) : (
        <GhostButton onClick={() => setConfirming(true)}>
          <MonitorSmartphone className="w-4 h-4" aria-hidden="true" /> تسجيل الخروج من كل الأجهزة
        </GhostButton>
      )}
    </Panel>
  );
}

function DataPanel() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const go = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      await requestDataExport();
      setMessage({ type: 'success', text: 'وصلنا طلبك. هنجهز نسخة من بياناتك ونبعتهالك على إيميلك أو واتساب.' });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, 'مقدرناش نسجل الطلب، حاولي تاني بكرة') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Panel
      title="بياناتك"
      titleId="data-title"
      description="من حقك تاخدي نسخة من البيانات اللي عندنا عنك، طبقًا لقانون حماية البيانات الشخصية."
    >
      <FormAlert type={message.type || 'error'}>{message.text}</FormAlert>
      <div className="flex flex-wrap items-center gap-3">
        <GhostButton loading={loading} onClick={go} disabled={message.type === 'success'}>
          <FileDown className="w-4 h-4" aria-hidden="true" /> طلب نسخة من بياناتي
        </GhostButton>
        <Link to="/privacy" className="text-sm font-bold text-gray-600 hover:text-pink-600">سياسة الخصوصية</Link>
      </div>
    </Panel>
  );
}

function DeletePanel({ account, onChange }) {
  const [step, setStep] = useState('idle'); // idle | confirm | code
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const viaPhone = Boolean(account.phone);

  const sendCode = async () => {
    setLoading(true);
    setError('');
    try {
      await sendDeletionCode();
      setStep('code');
    } catch (err) {
      setError(getErrorMessage(err, 'مقدرناش نبعت الكود، حاولي تاني'));
    } finally {
      setLoading(false);
    }
  };

  const confirm = async (code) => {
    setLoading(true);
    setError('');
    try {
      onChange(await scheduleDeletion(code));
      setStep('idle');
    } catch (err) {
      setError(getErrorMessage(err, 'الكود مش صحيح'));
    } finally {
      setLoading(false);
    }
  };

  const undo = async () => {
    setLoading(true);
    setError('');
    try {
      onChange(await cancelDeletion());
    } catch (err) {
      setError(getErrorMessage(err, 'حصلت مشكلة، حاولي تاني'));
    } finally {
      setLoading(false);
    }
  };

  if (account.deletionScheduledAt) {
    return (
      <Panel title="مسح الحساب" titleId="delete-title">
        <FormAlert>{error}</FormAlert>
        <div className="rounded-xl bg-red-50 border border-red-200 p-4">
          <p className="text-sm text-red-800 leading-relaxed mb-3">
            حسابك هيتمسح نهائيًا يوم <strong>{formatDate(account.deletionScheduledAt)}</strong>. لو غيرتي رأيك، تقدري تلغي المسح قبل اليوم ده.
          </p>
          <GhostButton loading={loading} onClick={undo}>إلغاء مسح الحساب</GhostButton>
        </div>
      </Panel>
    );
  }

  return (
    <Panel title="مسح الحساب" titleId="delete-title">
      <FormAlert>{error}</FormAlert>
      {step === 'idle' && (
        <>
          <p className="text-sm text-gray-600 leading-relaxed mb-4">
            لو مسحتي حسابك، بياناتك الشخصية وعناوينك ونقاطك بتتمسح نهائيًا بعد {DELETION_GRACE_DAYS} يوم.
          </p>
          <GhostButton danger onClick={() => setStep('confirm')}>
            <Trash2 className="w-4 h-4" aria-hidden="true" /> مسح حسابي
          </GhostButton>
        </>
      )}

      {step === 'confirm' && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-900">
          <p className="flex items-center gap-2 font-bold mb-2">
            <AlertTriangle className="w-4 h-4" aria-hidden="true" /> قبل ما تكملي:
          </p>
          <ul className="list-disc pr-5 space-y-1 leading-relaxed mb-4">
            <li>الحساب بيتمسح بعد {DELETION_GRACE_DAYS} يوم، وتقدري تلغي المسح في الفترة دي.</li>
            <li>نقاط المكافآت ({account.points} نقطة) والعناوين المحفوظة هتضيع.</li>
            <li>الطلبات اللي لسه ما وصلتش هتكمل عادي.</li>
            <li>بنحتفظ بفواتير الطلبات اللي القانون بيلزمنا بيها، من غير اسمك ولا رقمك ولا عنوانك.</li>
          </ul>
          <div className="flex flex-wrap gap-2">
            <GhostButton danger loading={loading} onClick={sendCode}>
              ابعتي كود التأكيد {viaPhone ? 'على واتساب' : 'على الإيميل'}
            </GhostButton>
            <GhostButton onClick={() => setStep('idle')}>رجوع</GhostButton>
          </div>
        </div>
      )}

      {step === 'code' && (
        <OtpStep
          target={viaPhone ? formatPhone(account.phone) : maskEmail(account.email)}
          channel={viaPhone ? 'whatsapp' : 'email'}
          onResend={() => sendDeletionCode()}
          onSubmit={confirm}
          onBack={() => setStep('confirm')}
          submitLabel="تأكيد مسح الحساب"
          loading={loading}
          error={error}
        />
      )}
    </Panel>
  );
}

export default function AccountSecurity() {
  const { account, updateAccount, signOut } = useAccount();
  return (
    <div className="space-y-5">
      <SectionHeader title="الأمان والخصوصية" description="كلمة السر، الأجهزة اللي داخلة على حسابك، وبياناتك." />
      <PasswordPanel account={account} />
      <DevicesPanel onSignedOut={signOut} />
      <DataPanel />
      <DeletePanel account={account} onChange={updateAccount} />
    </div>
  );
}
