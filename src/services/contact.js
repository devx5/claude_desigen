import { api } from '../lib/api';
import { STORE_WHATSAPP, normalizeEgyptPhone } from '../lib/order';

/**
 * "Contact us" messages.
 *
 * Backend (planned, needs approval):
 *   POST /api/v1/contact   { name, contact_method, phone?, email?, subject, message, website (honeypot, must be empty) }
 *     contact_method: 'phone' | 'email'. Only the matching field is sent and it is required:
 *     'phone' -> phone (Egyptian mobile, 01XXXXXXXXX), 'email' -> email (valid address).
 *     Laravel: 'contact_method' => 'required|in:phone,email',
 *              'phone' => 'required_if:contact_method,phone|prohibited_if:contact_method,email',
 *              'email' => 'required_if:contact_method,email|prohibited_if:contact_method,phone|email:rfc'
 *     -> 201 { data: { id } }
 *   Table contact_messages: name, contact_method, phone (nullable), email (nullable), subject, message, status (new|replied|closed),
 *   ip_hash, user_agent, handled_by, timestamps. Staff see them in the dashboard and get a notification.
 *   Throttle (e.g. 5 per hour per IP) + the honeypot field stop spam bots.
 *
 * Until then the message is sent to the store's WhatsApp, already written, so it is never lost
 * and the customer is never told "sent" when it wasn't.
 */
export const CONTACT_ENDPOINT_READY = false;

export const CONTACT_SUBJECTS = ['استفسار عام', 'تتبع طلب سابق', 'استشارة تجميلية', 'شكوى أو اقتراح'];

/** Returns { values, errors } with clean values and Arabic error messages */
export function validateContact(form) {
  const errors = {};
  const name = String(form.name || '').trim().slice(0, 100);
  const phone = normalizeEgyptPhone(form.phone);
  const email = String(form.email || '').trim().toLowerCase().slice(0, 120);
  const subject = CONTACT_SUBJECTS.includes(form.subject) ? form.subject : CONTACT_SUBJECTS[0];
  const message = String(form.message || '').trim().slice(0, 2000);

  if (name.length < 2) errors.name = 'اكتبي اسمك';
  const method = form.method === 'email' ? 'email' : 'phone';
  if (method === 'phone') {
    if (!String(form.phone || '').trim()) errors.phone = 'اكتبي رقم موبايلك عشان نرد عليكي';
    else if (!phone) errors.phone = 'رقم موبايل مصري صحيح، زي 01012345678';
  } else if (!email) errors.email = 'اكتبي بريدك الإلكتروني عشان نرد عليكي';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'البريد الإلكتروني مش مكتوب صح';
  if (message.length < 5) errors.message = 'اكتبي رسالتك';

  // Only the chosen way of contact is sent
  const reach = method === 'phone' ? { phone: phone || '' } : { email };
  return { values: { name, contact_method: method, ...reach, subject, message }, errors };
}

function whatsAppText(v) {
  return [
    `📩 *رسالة من صفحة اتصل بنا*`,
    `السبب: ${v.subject}`,
    `الاسم: ${v.name}`,
    v.phone ? `الموبايل: ${v.phone}` : null,
    v.email ? `البريد: ${v.email}` : null,
    '',
    v.message,
  ]
    .filter((l) => l !== null)
    .join('\n');
}

/**
 * Sends the message. Returns { channel: 'server' } or { channel: 'whatsapp', url }.
 * For WhatsApp the caller opens the url (inside the click, or the browser blocks the popup).
 */
export async function sendContactMessage(values) {
  if (CONTACT_ENDPOINT_READY) {
    await api.post('/v1/contact', { ...values, website: '' });
    return { channel: 'server' };
  }
  return { channel: 'whatsapp', url: `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(whatsAppText(values))}` };
}
