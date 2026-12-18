// Orders service. Every page talks to orders ONLY through these functions.
//
// Now (no backend yet): orders are saved in this browser (localStorage), and the store
// receives each order on WhatsApp.
//
// Later (Laravel): replace the body of each function with an API call and keep the same
// names, so no page needs to change:
//   createOrder -> POST /api/orders   body: { items: [{ product_id, quantity }], customer, coupon }
//                  The server reads real prices from the DB, recalculates totals and shipping,
//                  creates the order number and returns the saved order.
//   getOrder    -> GET  /api/orders/{number}?phone=...   (phone required so nobody can browse orders)
//   status      -> comes from the DB, updated by staff in the dashboard.
import { createOrderNumber, calculateTotals, ORDER_NUMBER_PATTERN, normalizeEgyptPhone } from '../lib/order';

const STORAGE_KEY = 'mk_orders_v1';
const MAX_SAVED = 30;

function readAll() {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(list) ? list.filter((o) => o && ORDER_NUMBER_PATTERN.test(o.number)) : [];
  } catch {
    return [];
  }
}

function writeAll(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_SAVED)));
  } catch {
    /* storage blocked: the order still went out on WhatsApp */
  }
}

/** items: cart lines, customer: validated values from validateCustomer */
export async function createOrder({ items, customer, discountPercent = 0 }) {
  if (!items?.length) throw new Error('السلة فاضية');
  const order = {
    number: createOrderNumber(),
    createdAt: new Date().toISOString(),
    status: 'received',
    statusHistory: [{ status: 'received', at: new Date().toISOString() }],
    customer,
    items: items.map(({ key, productId, title, brand, image, price, quantity }) => ({
      key, productId, title, brand, image, price, quantity,
    })),
    totals: calculateTotals(items, discountPercent),
  };
  writeAll([order, ...readAll()]);
  return order;
}

export async function getOrder(number) {
  const clean = String(number || '').trim().toUpperCase();
  if (!ORDER_NUMBER_PATTERN.test(clean)) return null;
  return readAll().find((o) => o.number === clean) || null;
}

/** For the tracking page: the order number and the phone must match */
export async function findOrder(number, phone) {
  const order = await getOrder(number);
  const p = normalizeEgyptPhone(phone);
  return order && p && order.customer.phone === p ? order : null;
}

export async function listMyOrders() {
  return readAll();
}
