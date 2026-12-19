import { api } from '../lib/api';
import { STORE_WHATSAPP, normalizeEgyptPhone } from '../lib/order';

/**
 * "رسائل مكه": offers and new products on WhatsApp.
 *
 * Backend (planned, needs approval):
 *   POST /api/v1/newsletter   { phone, website (honeypot) }  -> 201
 *   Table newsletter_subscribers: phone (unique), channel (whatsapp), consent_at, source,
 *   unsubscribed_at, timestamps. Sending uses approved WhatsApp Business templates,
 *   every message has a way to stop, and the list is never shown in the frontend.
 *   Throttle per IP.
 *
 * Until then the request goes to the store's WhatsApp already written, so the team adds the number.
 */
export const NEWSLETTER_ENDPOINT_READY = false;

/** Returns { channel: 'server' } or { channel: 'whatsapp', url }; throws Error with an Arabic message */
export async function subscribeToMessages(rawPhone) {
  const phone = normalizeEgyptPhone(rawPhone);
  if (!phone) throw new Error('رقم موبايل مصري صحيح، زي 01012345678');

  if (NEWSLETTER_ENDPOINT_READY) {
    await api.post('/v1/newsletter', { phone, website: '' });
    return { channel: 'server' };
  }
  const text = `مرحبًا، عايزة أشترك في رسائل مكه (العروض والمنتجات الجديدة) على الرقم ده: ${phone}`;
  return { channel: 'whatsapp', url: `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text)}` };
}
