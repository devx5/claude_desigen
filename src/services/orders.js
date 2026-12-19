// Orders service. Every page talks to orders ONLY through these functions.
//
// ORDERS_API_READY = false (now): the order is saved in this browser and the store receives it
// on WhatsApp (the checkout opens the message). Prices and totals shown are for display.
//
// ORDERS_API_READY = true (Laravel), same function names, no page changes:
//
//   POST /api/v1/orders   multipart/form-data
//     header  Idempotency-Key: <uuid>   one key per checkout attempt: a double click or a retry
//                                       after a network error returns the same order, never two
//     payload (JSON text):
//       { items: [{ product_id, variant_id, quantity }],        <- no prices: the server reads its own
//         customer: { name, phone, alt_phone, governorate, city, address, notes },
//         payment: { method: cod|vodafone_cash|instapay, reference },
//         coupon }
//     payment_proof (file): required for vodafone_cash / instapay. Server checks the real type
//                           from the bytes, max 5 MB, stores it PRIVATELY (staff only, never a public URL).
//     The server: checks stock, reads real prices, works out shipping/discount/total, saves the order
//     (status "received", payment_status "cod" or "pending_verification"), notifies the team.
//     -> 201 { data: order }   (shape: see normalizeOrder below)
//     Throttle per IP / phone so nobody floods fake orders.
//
//   POST /api/v1/orders/track   { number, phone }   -> { data: order }   404 if they don't match
//     POST (not GET) so the phone never appears in URLs or server logs. Throttled.
//     The public order number (MK-YYMMDD-XXXXXX, random) is not the database id: ids are
//     sequential and guessable, the public number isn't.
//
//   GET /api/v1/me/orders   (signed in) -> { data: [order, ...] }
import { api } from '../lib/api';
import { createOrderNumber, calculateTotals, ORDER_NUMBER_PATTERN, normalizeEgyptPhone } from '../lib/order';
import { initialPaymentStatus, isManualPayment } from '../lib/payment';

export const ORDERS_API_READY = false;

const STORAGE_KEY = 'mk_orders_v1'; // receipts of orders placed from this device
const MAX_SAVED = 30;
const TRACKED_KEY = 'mk_tracked_v1'; // orders found by tracking, this tab only

function readList(storage, key) {
  try {
    const list = JSON.parse(storage.getItem(key) || '[]');
    return Array.isArray(list) ? list.filter((o) => o && ORDER_NUMBER_PATTERN.test(o.number)) : [];
  } catch {
    return [];
  }
}

function writeList(storage, key, list) {
  try {
    storage.setItem(key, JSON.stringify(list.slice(0, MAX_SAVED)));
  } catch {
    /* storage blocked: nothing saved on this device */
  }
}

const readAll = () => readList(localStorage, STORAGE_KEY);
function saveReceipt(order) {
  writeList(localStorage, STORAGE_KEY, [order, ...readAll().filter((o) => o.number !== order.number)]);
}

/** The server's order -> the shape the pages use (also accepts the local shape as is) */
function normalizeOrder(raw) {
  if (!raw || !ORDER_NUMBER_PATTERN.test(String(raw.number || ''))) return null;
  const c = raw.customer || {};
  const p = raw.payment || {};
  const t = raw.totals || {};
  const method = p.method || c.payment || 'cod';
  return {
    number: raw.number,
    createdAt: raw.created_at || raw.createdAt,
    status: raw.status || 'received',
    statusHistory: (raw.status_history || raw.statusHistory || []).map((h) => ({ status: h.status, at: h.at })),
    customer: {
      name: c.name || '',
      phone: c.phone || '',
      altPhone: c.alt_phone ?? c.altPhone ?? '',
      governorate: c.governorate || '',
      city: c.city || '',
      address: c.address || '',
      notes: c.notes || '',
      payment: method,
    },
    payment: {
      method,
      status: p.status || initialPaymentStatus(method),
      reference: p.reference || '',
      proofUploaded: Boolean(p.proof_uploaded ?? p.proofUploaded),
    },
    items: (raw.items || []).map((i) => ({
      key: i.key || String(i.variant_id ?? i.product_id ?? i.productId),
      productId: i.product_id ?? i.productId,
      variantId: i.variant_id ?? i.variantId ?? null,
      variantLabel: i.variant_label || i.variantLabel || '',
      title: i.name || i.title || '',
      brand: i.brand || '',
      image: i.image || i.thumbnail || '',
      price: Number(i.unit_price ?? i.price) || 0,
      quantity: Number(i.quantity) || 1,
    })),
    coupon: raw.coupon || null,
    totals: {
      subtotal: Number(t.subtotal) || 0,
      discount: Number(t.discount) || 0,
      shipping: Number(t.shipping) || 0,
      total: Number(t.total) || 0,
    },
    serverConfirmed: Boolean(raw.server_confirmed ?? ORDERS_API_READY),
  };
}

/** A new key for one checkout attempt (reuse it on retry so the server never makes two orders) */
export function newCheckoutKey() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/**
 * items: cart lines, customer: validated values from validateCustomer,
 * coupon: the code text only (its discount is decided by the server, never here),
 * paymentProof: the transfer screenshot (File) for manual payments.
 */
export async function createOrder({ items, customer, coupon = '', paymentProof = null, checkoutKey }) {
  if (!items?.length) throw new Error('السلة فاضية');
  const method = customer.payment || 'cod';
  if (isManualPayment(method) && !paymentProof) throw new Error('missing payment proof');

  if (ORDERS_API_READY) {
    const { payment, paymentRef, altPhone, ...rest } = customer;
    const form = new FormData();
    form.append(
      'payload',
      JSON.stringify({
        items: items.map((i) => ({ product_id: i.productId ?? i.key, variant_id: i.variantId ?? null, quantity: i.quantity })),
        customer: { ...rest, alt_phone: altPhone || null },
        payment: { method: payment, reference: paymentRef || null },
        coupon: coupon || null,
      })
    );
    if (paymentProof) form.append('payment_proof', paymentProof);
    const { data } = await api.post('/v1/orders', form, { headers: { 'Idempotency-Key': checkoutKey || newCheckoutKey() } });
    const order = normalizeOrder(data?.data ?? data);
    if (!order) throw new Error('bad order response');
    saveReceipt(order);
    return order;
  }

  // Not connected yet: keep a receipt on this device; the store gets the order on WhatsApp.
  // The screenshot can't be uploaded anywhere yet, so the customer sends it in the chat.
  const now = new Date().toISOString();
  const order = normalizeOrder({
    number: createOrderNumber(),
    createdAt: now,
    status: 'received',
    statusHistory: [{ status: 'received', at: now }],
    customer,
    payment: { method, status: initialPaymentStatus(method), reference: customer.paymentRef || '', proofUploaded: false },
    items: items.map(({ key, productId, variantId, variantLabel, title, brand, image, price, quantity }) => ({
      key, productId, variantId: variantId ?? null, variantLabel: variantLabel || '', title, brand, image, price, quantity,
    })),
    coupon: coupon || null,
    totals: calculateTotals(items),
    server_confirmed: false,
  });
  saveReceipt(order);
  return order;
}

/** An order this device knows: placed here, or found by tracking in this tab */
export async function getOrder(number) {
  const clean = String(number || '').trim().toUpperCase();
  if (!ORDER_NUMBER_PATTERN.test(clean)) return null;
  const found =
    readAll().find((o) => o.number === clean) || readList(sessionStorage, TRACKED_KEY).find((o) => o.number === clean);
  return found ? normalizeOrder(found) : null;
}

/** For the tracking page: the order number and the phone must match */
export async function findOrder(number, phone) {
  const clean = String(number || '').trim().toUpperCase();
  const p = normalizeEgyptPhone(phone);
  if (!ORDER_NUMBER_PATTERN.test(clean) || !p) return null;

  if (ORDERS_API_READY) {
    try {
      const { data } = await api.post('/v1/orders/track', { number: clean, phone: p });
      const order = normalizeOrder(data?.data ?? data);
      if (order) {
        writeList(sessionStorage, TRACKED_KEY, [order, ...readList(sessionStorage, TRACKED_KEY).filter((o) => o.number !== clean)]);
        // a receipt from this device gets the latest status too
        if (readAll().some((o) => o.number === clean)) saveReceipt(order);
      }
      return order;
    } catch (err) {
      if (err?.response?.status === 404) return null;
      throw err;
    }
  }

  const order = await getOrder(clean);
  return order && order.customer.phone === p ? order : null;
}

/** "طلباتي": the signed-in customer's orders from the server, otherwise the ones placed on this device */
export async function listMyOrders({ signedIn = false } = {}) {
  if (ORDERS_API_READY && signedIn) {
    const { data } = await api.get('/v1/me/orders');
    const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
    return list.map(normalizeOrder).filter(Boolean);
  }
  return readAll().map(normalizeOrder).filter(Boolean);
}
