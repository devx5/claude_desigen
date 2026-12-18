// Real customer feedback received outside the website (WhatsApp, Instagram, the shop's Google page).
//
// Rules, because these are shown to every visitor as real people:
// - Only real messages, with the customer's permission. Never write or "improve" one.
// - First name + last initial only (privacy): 'سارة م.'
// - `source` says where it came from; these never get the "verified buyer" badge
//   (that badge is only for reviews the backend links to a real order).
//
// Example:
// { id: 'wa-1', name: 'سارة م.', rating: 5, comment: '...', date: '2026-11-20', source: 'whatsapp' },
export const STORE_TESTIMONIALS = [];
