/**
 * DEV ONLY. A sample signed-in customer so the account pages can be reviewed before login and the
 * account API are connected. Loaded by services/account.js only when `npm run dev` is running;
 * the production build leaves this file out. Delete it when ACCOUNT_API_READY is true.
 * Shapes match the backend JSON (see the contract in services/account.js).
 */
const IMG = 'https://cdn.dummyjson.com/product-images';
const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();

export function createSampleAccount() {
  return {
    me: {
      id: 1,
      name: 'سارة محمد',
      phone: '01012345678',
      email: 'sara@example.com',
      phone_verified_at: daysAgo(120),
      email_verified_at: daysAgo(120),
      has_password: true,
      birth_day: 12,
      birth_month: 4,
      birth_year: 1998,
      points_balance: 240,
      created_at: daysAgo(120),
      deletion_scheduled_at: null,
    },
    addresses: [
      {
        id: 'a1',
        label: 'البيت',
        name: 'سارة محمد',
        phone: '01012345678',
        alt_phone: '',
        governorate: 'القاهرة',
        city: 'مدينة نصر',
        address: '12 شارع عباس العقاد، عمارة 5، الدور الثالث، شقة 9',
        landmark: 'جنب سيتي ستارز',
        is_default: true,
      },
      {
        id: 'a2',
        label: 'الشغل',
        name: 'سارة محمد',
        phone: '01012345678',
        alt_phone: '01112345678',
        governorate: 'الجيزة',
        city: 'الدقي',
        address: '40 شارع التحرير، الدور السادس، مكتب 14',
        landmark: '',
        is_default: false,
      },
    ],
    preferences: { offers_whatsapp: true, offers_email: false },
    // Already in the page shape (like services/orders returns). `sample` = no order page to open.
    orders: [
      {
        sample: true,
        number: 'MK-261214-H7K2QD',
        createdAt: daysAgo(5),
        status: 'shipped',
        customer: { name: 'سارة محمد', phone: '01012345678', governorate: 'القاهرة', city: 'مدينة نصر', address: '12 شارع عباس العقاد، عمارة 5، الدور الثالث، شقة 9', payment: 'vodafone_cash' },
        payment: { method: 'vodafone_cash', status: 'paid', reference: 'TX-88912', proofUploaded: true },
        items: [
          { key: 'p-7', productId: 7, title: 'Chanel Coco Noir Eau De', brand: 'Chanel', image: `${IMG}/fragrances/chanel-coco-noir-eau-de/thumbnail.webp`, price: 129.99, quantity: 1 },
          { key: 'p-4', productId: 4, title: 'Red Lipstick', brand: 'Chic Cosmetics', image: `${IMG}/beauty/red-lipstick/thumbnail.webp`, price: 12.99, quantity: 2 },
        ],
        totals: { subtotal: 155.97, discount: 0, shipping: 50, total: 205.97 },
      },
      {
        sample: true,
        number: 'MK-261102-P3M9TX',
        createdAt: daysAgo(47),
        status: 'delivered',
        customer: { name: 'سارة محمد', phone: '01012345678', governorate: 'الجيزة', city: 'الدقي', address: '40 شارع التحرير، الدور السادس، مكتب 14', payment: 'cod' },
        payment: { method: 'cod', status: 'cod', reference: '', proofUploaded: false },
        items: [
          { key: 'p-119', productId: 119, title: 'Olay Ultra Moisture Shea Butter Body Wash', brand: 'Olay', image: `${IMG}/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp`, price: 12.99, quantity: 1 },
          { key: 'p-2', productId: 2, title: 'Eyeshadow Palette with Mirror', brand: 'Glamour Beauty', image: `${IMG}/beauty/eyeshadow-palette-with-mirror/thumbnail.webp`, price: 19.99, quantity: 1 },
          { key: 'p-1', productId: 1, title: 'Essence Mascara Lash Princess', brand: 'Essence', image: `${IMG}/beauty/essence-mascara-lash-princess/thumbnail.webp`, price: 9.99, quantity: 1 },
        ],
        totals: { subtotal: 42.97, discount: 0, shipping: 50, total: 92.97 },
      },
      {
        sample: true,
        number: 'MK-260918-W4N6RB',
        createdAt: daysAgo(92),
        status: 'cancelled',
        customer: { name: 'سارة محمد', phone: '01012345678', governorate: 'القاهرة', city: 'مدينة نصر', address: '12 شارع عباس العقاد', payment: 'cod' },
        payment: { method: 'cod', status: 'cod', reference: '', proofUploaded: false },
        items: [
          { key: 'p-8', productId: 8, title: "Dior J'adore", brand: 'Dior', image: `${IMG}/fragrances/dior-j'adore/thumbnail.webp`, price: 89.99, quantity: 1 },
        ],
        totals: { subtotal: 89.99, discount: 0, shipping: 50, total: 139.99 },
      },
    ],
  };
}
