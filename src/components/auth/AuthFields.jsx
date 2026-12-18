import { useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { passwordChecks } from '../../lib/authValidation';

const inputBase =
  'w-full h-12 rounded-xl border bg-white text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition focus:ring-4';
const inputState = (error) =>
  error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : 'border-gray-200 hover:border-gray-300 focus:border-accent-500 focus:ring-accent-100';

/** Label + input + error/hint, all linked for screen readers */
export function Field({ label, error, hint, icon: Icon, end, className = '', inputRef, ...input }) {
  const id = useId();
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-bold text-gray-700 mb-1.5">
        {label}
      </label>
      <div className="relative">
        {Icon && <Icon className="w-[18px] h-[18px] text-gray-400 absolute top-1/2 -translate-y-1/2 right-3.5 pointer-events-none" aria-hidden="true" />}
        <input
          id={id}
          ref={inputRef}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${inputBase} ${inputState(error)} ${Icon ? 'pr-11' : 'pr-4'} ${end ? 'pl-12' : 'pl-4'}`}
          {...input}
        />
        {end && <div className="absolute inset-y-0 left-1.5 flex items-center">{end}</div>}
      </div>
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-xs font-semibold text-red-600 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> {error}
        </p>
      ) : (
        hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-500">{hint}</p>
      )}
    </div>
  );
}

/** Password with show/hide */
export function PasswordField(props) {
  const [show, setShow] = useState(false);
  return (
    <Field
      {...props}
      type={show ? 'text' : 'password'}
      dir="ltr"
      end={
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          aria-pressed={show}
          className="w-9 h-9 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 flex items-center justify-center"
        >
          {show ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
        </button>
      }
    />
  );
}

/** Egyptian mobile number: shown with a fixed +20 so people know the format */
export function PhoneField({ error, ...props }) {
  return (
    <Field
      {...props}
      error={error}
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      dir="ltr"
      placeholder="01X XXXX XXXX"
      maxLength={16}
      end={<span className="px-2.5 py-1 rounded-lg bg-gray-100 text-xs font-bold text-gray-600 tabular-nums" dir="ltr">🇪🇬 +20</span>}
    />
  );
}

export function PasswordStrength({ value }) {
  const checks = passwordChecks(value);
  const passed = checks.filter((c) => c.ok).length + (value.length >= 12 ? 1 : 0);
  const levels = ['', 'ضعيفة', 'متوسطة', 'كويسة', 'قوية'];
  const colors = ['bg-gray-200', 'bg-red-500', 'bg-amber-500', 'bg-emerald-500', 'bg-emerald-600'];
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${value && i <= passed ? colors[passed] : 'bg-gray-200'}`} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px]">
        {value && <span className="font-bold text-gray-600">قوة كلمة المرور: {levels[passed]}</span>}
        {checks.map((c) => (
          <span key={c.label} className={`flex items-center gap-1 ${c.ok ? 'text-emerald-600' : 'text-gray-400'}`}>
            <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

const toLatin = (s) => s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '');

/** 6 boxes; typing, backspace, paste and SMS autofill (one-time-code) all work */
export function OtpInput({ value, onChange, onComplete, error, disabled }) {
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const set = (next) => {
    const v = next.slice(0, 6);
    onChange(v);
    if (v.length === 6) onComplete?.(v);
  };

  const onInput = (i, raw) => {
    const d = toLatin(raw);
    if (!d) return;
    if (d.length > 1) {
      // paste or autofill into one box
      set(d);
      refs.current[Math.min(d.length, 5)]?.focus();
      return;
    }
    const arr = digits.slice();
    arr[i] = d;
    set(arr.join('').replace(/\s/g, ''));
    refs.current[i + 1]?.focus();
  };

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const arr = digits.slice();
      if (arr[i]) arr[i] = '';
      else if (i > 0) {
        arr[i - 1] = '';
        refs.current[i - 1]?.focus();
      }
      onChange(arr.join(''));
    } else if (e.key === 'ArrowLeft') refs.current[i + 1]?.focus();
    else if (e.key === 'ArrowRight') refs.current[i - 1]?.focus();
  };

  return (
    <div>
      <div className="flex justify-center gap-2 sm:gap-3" dir="ltr" role="group" aria-label="كود التحقق المكون من 6 أرقام">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={d}
            disabled={disabled}
            onChange={(e) => onInput(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            onFocus={(e) => e.target.select()}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            aria-label={`الرقم ${i + 1}`}
            aria-invalid={Boolean(error)}
            autoFocus={i === 0}
            className={`w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-extrabold rounded-xl border-2 bg-white tabular-nums outline-none transition focus:ring-4 ${
              error ? 'border-red-400 focus:ring-red-100' : d ? 'border-accent-500 focus:ring-accent-100' : 'border-gray-200 focus:border-accent-500 focus:ring-accent-100'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/** Tabs for "phone / email" */
export function MethodTabs({ value, onChange, options }) {
  return (
    <div role="tablist" aria-label="طريقة الدخول" className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-xl mb-6">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex items-center justify-center gap-2 h-10 rounded-lg text-sm font-bold transition ${
            value === o.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <o.icon className="w-4 h-4" aria-hidden="true" /> {o.label}
        </button>
      ))}
    </div>
  );
}

export function SubmitButton({ loading, children, ...props }) {
  return (
    <button
      type="submit"
      disabled={loading || props.disabled}
      {...props}
      className="w-full h-12 rounded-xl bg-accent-600 hover:bg-accent-700 disabled:bg-accent-300 disabled:cursor-not-allowed text-white font-bold shadow-lg shadow-accent-600/20 transition active:scale-[0.99] flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-accent-200"
    >
      {loading && <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/** Error / info / success box at the top of the form */
export function FormAlert({ type = 'error', children }) {
  if (!children) return null;
  const styles = {
    error: ['bg-red-50 border-red-200 text-red-700', AlertCircle],
    info: ['bg-brand-50 border-brand-200 text-brand-800', Info],
    success: ['bg-emerald-50 border-emerald-200 text-emerald-800', CheckCircle2],
  }[type];
  const Icon = styles[1];
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm mb-5 ${styles[0]}`}>
      <Icon className="w-5 h-5 shrink-0 mt-px" aria-hidden="true" />
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}

/** Shown when the account API is not connected yet: points to what works without an account */
export function AuthUnavailable() {
  return (
    <FormAlert type="info">
      <span className="font-bold block mb-1">الحسابات هتتفعل قريب جدًا.</span>
      لحد ما ده يحصل، تقدر تشتري عادي من غير حساب، وتتابع طلبك برقم الطلب ورقم موبايلك.
      <span className="flex flex-wrap gap-4 mt-2 font-bold">
        <Link to="/cart" className="underline underline-offset-2">كمّل الشراء</Link>
        <Link to="/track-order" className="underline underline-offset-2">تتبع طلب</Link>
      </span>
    </FormAlert>
  );
}

export function PreviewBanner() {
  return (
    <p className="mb-4 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">
      وضع المعاينة (development فقط): الباك إند مش متوصل، فمفيش كود بيتبعت ومحدش بيسجل دخول.
    </p>
  );
}
