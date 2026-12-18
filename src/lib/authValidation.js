// Same rules as the Laravel form requests, checked in the browser first for instant feedback.
// The server checks them again; this is only for UX.
import { normalizeEgyptPhone } from './order';

export { normalizeEgyptPhone };

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const normalizeEmail = (v) => String(v || '').trim().toLowerCase().slice(0, 255);

/** Password::min(8)->letters()->numbers()->max(72) */
export function passwordChecks(pw) {
  return [
    { ok: pw.length >= 8, label: '8 حروف على الأقل' },
    { ok: /[A-Za-z؀-ۿ]/.test(pw), label: 'حروف' },
    { ok: /\d/.test(pw), label: 'أرقام' },
  ];
}

export const passwordValid = (pw) => pw.length <= 72 && passwordChecks(pw).every((c) => c.ok);

export function validateName(name) {
  const v = String(name || '').replace(/\s+/g, ' ').trim();
  if (v.length < 2) return 'اكتب اسمك (حرفين على الأقل).';
  if (v.length > 100 || /[<>]/.test(v)) return 'الاسم مش صحيح.';
  return '';
}

export const phoneError = (v) => (normalizeEgyptPhone(v) ? '' : 'اكتب رقم موبايل مصري صحيح، زي 01012345678.');
export const emailError = (v) => (EMAIL_RE.test(normalizeEmail(v)) ? '' : 'اكتب بريد إلكتروني صحيح.');

/** "01012345678" -> "010 1234 5678" for display */
export const formatPhone = (p) => (p ? `${p.slice(0, 3)} ${p.slice(3, 7)} ${p.slice(7)}` : '');

/** Show the visitor which email/phone the code went to, without the full value */
export function maskEmail(email) {
  const [u, d] = email.split('@');
  if (!d) return email;
  return `${u.slice(0, 2)}${'•'.repeat(Math.max(1, u.length - 2))}@${d}`;
}
