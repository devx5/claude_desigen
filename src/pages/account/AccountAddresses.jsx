import { useEffect, useRef, useState } from 'react';
import { MapPin, Plus, Pencil, Trash2, Star } from 'lucide-react';
import { useAccount } from './accountContext';
import { card, SectionHeader, GhostButton, Skeleton } from '../../components/account/AccountUi';
import { Field, PhoneField, SubmitButton, FormAlert } from '../../components/auth/AuthFields';
import { getErrorMessage } from '../../lib/api';
import { GOVERNORATES } from '../../lib/order';
import { formatPhone } from '../../lib/authValidation';
import {
  ADDRESS_LABELS,
  MAX_ADDRESSES,
  listAddresses,
  saveAddress,
  deleteAddress,
  setDefaultAddress,
  validateAddress,
} from '../../services/account';

const selectClass = (error) =>
  `w-full h-12 rounded-xl border bg-white px-3 text-[15px] text-gray-900 outline-none transition focus:ring-4 ${
    error ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-accent-500 focus:ring-accent-100'
  }`;

function AddressForm({ initial, onSaved, onCancel, isFirst }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const { values, errors: found } = validateAddress(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setError('');
    try {
      await saveAddress(values, initial.id || null);
      onSaved(initial.id ? 'اتعدل العنوان.' : 'اتضاف العنوان.');
    } catch (err) {
      setError(getErrorMessage(err, 'مقدرناش نحفظ العنوان، حاولي تاني'));
      setSaving(false);
    }
  };

  return (
    <form ref={ref} onSubmit={submit} noValidate className={`${card} p-5 sm:p-6 space-y-4 scroll-mt-28`} aria-label={initial.id ? 'تعديل العنوان' : 'عنوان جديد'}>
      <h2 className="text-base font-bold text-gray-900">{initial.id ? 'تعديل العنوان' : 'عنوان جديد'}</h2>
      <FormAlert>{error}</FormAlert>

      <fieldset>
        <legend className="block text-sm font-bold text-gray-700 mb-1.5">اسم العنوان</legend>
        <div className="flex flex-wrap gap-2">
          {ADDRESS_LABELS.map((l) => (
            <label
              key={l}
              className={`min-h-10 px-4 rounded-full border text-sm font-bold flex items-center cursor-pointer transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-pink-300 ${
                form.label === l ? 'bg-pink-600 text-white border-pink-600' : 'bg-white text-gray-700 border-gray-200 hover:border-pink-200'
              }`}
            >
              <input type="radio" name="address-label" value={l} checked={form.label === l} onChange={set('label')} className="sr-only" />
              {l}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="اسم المستلمة" autoComplete="name" maxLength={80} value={form.name} onChange={set('name')} error={errors.name} />
        <PhoneField label="رقم الموبايل" value={form.phone} onChange={set('phone')} error={errors.phone} />
        <div>
          <label htmlFor="addr-gov" className="block text-sm font-bold text-gray-700 mb-1.5">المحافظة</label>
          <select
            id="addr-gov"
            value={form.governorate}
            onChange={set('governorate')}
            aria-invalid={Boolean(errors.governorate)}
            aria-describedby={errors.governorate ? 'addr-gov-err' : undefined}
            className={selectClass(errors.governorate)}
          >
            <option value="">اختاري المحافظة</option>
            {GOVERNORATES.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          {errors.governorate && <p id="addr-gov-err" className="mt-1.5 text-xs font-semibold text-red-600">{errors.governorate}</p>}
        </div>
        <Field label="المدينة / المنطقة" maxLength={60} value={form.city} onChange={set('city')} error={errors.city} />
      </div>

      <Field label="العنوان بالتفصيل" autoComplete="street-address" maxLength={250} placeholder="الشارع، رقم العمارة، الدور، الشقة" value={form.address} onChange={set('address')} error={errors.address} />

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="علامة مميزة (اختياري)" maxLength={120} placeholder="مثال: جنب صيدلية..." value={form.landmark} onChange={set('landmark')} />
        <PhoneField label="رقم إضافي (اختياري)" value={form.altPhone} onChange={set('altPhone')} error={errors.altPhone} />
      </div>

      {!isFirst && (
        <label className="flex items-center gap-2 text-sm font-bold text-gray-700 cursor-pointer">
          <input type="checkbox" checked={form.isDefault} onChange={set('isDefault')} className="w-4 h-4 accent-pink-600" />
          اجعليه العنوان الافتراضي
        </label>
      )}

      <div className="flex flex-wrap gap-2">
        <div className="w-44"><SubmitButton loading={saving}>حفظ العنوان</SubmitButton></div>
        <GhostButton onClick={onCancel}>إلغاء</GhostButton>
      </div>
    </form>
  );
}

function AddressCard({ address, onEdit, onDeleted, onDefault, busy }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <article className={`${card} p-5 flex flex-col ${address.isDefault ? 'ring-2 ring-pink-300' : ''}`}>
      <div className="flex items-center gap-2 mb-3">
        <MapPin className="w-4 h-4 text-pink-600" aria-hidden="true" />
        <h3 className="text-sm font-black text-gray-900">{address.label}</h3>
        {address.isDefault && <span className="text-[11px] font-bold text-pink-700 bg-pink-50 border border-pink-200 rounded-full px-2 py-0.5">الافتراضي</span>}
      </div>
      <div className="text-sm text-gray-700 leading-relaxed flex-1">
        <p className="font-bold text-gray-900">{address.name}</p>
        <p dir="ltr" className="tabular-nums" style={{ textAlign: 'right' }}>
          {formatPhone(address.phone)}
          {address.altPhone && ` · ${formatPhone(address.altPhone)}`}
        </p>
        <p>{address.governorate}، {address.city}</p>
        <p className="text-gray-600">{address.address}</p>
        {address.landmark && <p className="text-xs text-gray-500 mt-1">{address.landmark}</p>}
      </div>

      {confirming ? (
        <div className="mt-4 rounded-xl bg-red-50 border border-red-100 p-3">
          <p className="text-sm font-bold text-red-800 mb-2">تمسحي العنوان ده؟</p>
          <div className="flex gap-2">
            <GhostButton danger loading={busy} onClick={onDeleted}>أيوه، امسحيه</GhostButton>
            <GhostButton onClick={() => setConfirming(false)}>لا</GhostButton>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2 mt-4">
          <GhostButton onClick={onEdit}>
            <Pencil className="w-4 h-4" aria-hidden="true" /> تعديل
          </GhostButton>
          <GhostButton danger onClick={() => setConfirming(true)}>
            <Trash2 className="w-4 h-4" aria-hidden="true" /> مسح
          </GhostButton>
          {!address.isDefault && (
            <button type="button" disabled={busy} onClick={onDefault} className="inline-flex items-center gap-1 min-h-10 px-2 text-sm font-bold text-gray-600 hover:text-pink-600 cursor-pointer disabled:opacity-50">
              <Star className="w-4 h-4" aria-hidden="true" /> اجعليه الافتراضي
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default function AccountAddresses() {
  const { account } = useAccount();
  const [addresses, setAddresses] = useState(null);
  const [editing, setEditing] = useState(null); // null | 'new' | address
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const reload = () =>
    listAddresses()
      .then(setAddresses)
      .catch((err) => {
        setAddresses([]);
        setMessage({ type: 'error', text: getErrorMessage(err, 'مقدرناش نجيب عناوينك') });
      });

  useEffect(() => {
    let alive = true;
    listAddresses()
      .then((list) => alive && setAddresses(list))
      .catch((err) => {
        if (!alive) return;
        setAddresses([]);
        setMessage({ type: 'error', text: getErrorMessage(err, 'مقدرناش نجيب عناوينك') });
      });
    return () => {
      alive = false;
    };
  }, []);

  const run = async (id, fn, okText) => {
    setBusyId(id);
    setMessage({ type: '', text: '' });
    try {
      await fn();
      await reload();
      setMessage({ type: 'success', text: okText });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, 'حصلت مشكلة، حاولي تاني') });
    } finally {
      setBusyId(null);
    }
  };

  const saved = async (text) => {
    setEditing(null);
    await reload();
    setMessage({ type: 'success', text });
  };

  const full = addresses && addresses.length >= MAX_ADDRESSES;
  const emptyForm = {
    label: ADDRESS_LABELS[0],
    name: account.name,
    phone: account.phone,
    altPhone: '',
    governorate: '',
    city: '',
    address: '',
    landmark: '',
    isDefault: false,
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="عناويني"
        description="احفظي عناوينك واختاري منها وقت الطلب."
        action={
          addresses && !editing && !full && (
            <button type="button" onClick={() => setEditing('new')} className="btn btn-primary text-sm inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4" aria-hidden="true" /> إضافة عنوان
            </button>
          )
        }
      />

      <FormAlert type={message.type || 'error'}>{message.text}</FormAlert>
      {full && !editing && <FormAlert type="info">وصلتي لأقصى عدد ({MAX_ADDRESSES} عناوين). امسحي عنوان عشان تضيفي جديد.</FormAlert>}

      {editing && (
        <AddressForm
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? emptyForm : editing}
          isFirst={editing === 'new' && addresses?.length === 0}
          onSaved={saved}
          onCancel={() => setEditing(null)}
        />
      )}

      {addresses === null ? (
        <Skeleton rows={2} />
      ) : addresses.length === 0 && !editing ? (
        <div className={`${card} p-10 text-center`}>
          <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm text-gray-600">لسه مفيش عناوين محفوظة.</p>
          <button type="button" onClick={() => setEditing('new')} className="btn btn-primary mt-4 inline-flex text-sm">إضافة أول عنوان</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {addresses.map((a) => (
            <AddressCard
              key={a.id}
              address={a}
              busy={busyId === a.id}
              onEdit={() => setEditing(a)}
              onDeleted={() => run(a.id, () => deleteAddress(a.id), 'اتمسح العنوان.')}
              onDefault={() => run(a.id, () => setDefaultAddress(a.id), 'اتغير العنوان الافتراضي.')}
            />
          ))}
        </div>
      )}
    </div>
  );
}
