/**
 * Test offers in the exact JSON shape GET /api/v1/offers will return.
 * Used only while OFFERS_ENDPOINT_READY is false in services/offers.js, to review the cards and the
 * offers page. Delete this file when the API is live.
 * Ids, names, prices and images match the current test catalog, so the product links and the cart work.
 * The old prices (compare_at_price_cents) are made up for the preview.
 */
const IMG = 'https://cdn.dummyjson.com/product-images';

const offer = ({ id, name, brand, price, oldPrice, image, category, rating, endsAt = null }) => ({
  id,
  name,
  main_image_url: `${IMG}/${image}/thumbnail.webp`,
  price_cents: Math.round(price * 100),
  compare_at_price_cents: Math.round(oldPrice * 100),
  offer_ends_at: endsAt,
  in_stock: true,
  rating,
  brand: { name: brand },
  category,
});

const MAKEUP = { slug: 'makeup', name: 'المكياج' };
const SKINCARE = { slug: 'skincare', name: 'العناية بالبشرة' };
const BODYCARE = { slug: 'bodycare', name: 'العناية بالجسم' };
const FRAGRANCES = { slug: 'fragrances', name: 'العطور' };

export const SAMPLE_OFFERS = [
  offer({ id: 7, name: 'Chanel Coco Noir Eau De', brand: 'Chanel', price: 129.99, oldPrice: 165, image: 'fragrances/chanel-coco-noir-eau-de', category: FRAGRANCES, rating: 4.26 }),
  offer({ id: 2, name: 'Eyeshadow Palette with Mirror', brand: 'Glamour Beauty', price: 19.99, oldPrice: 26.5, image: 'beauty/eyeshadow-palette-with-mirror', category: MAKEUP, rating: 2.86 }),
  offer({ id: 119, name: 'Olay Ultra Moisture Shea Butter Body Wash', brand: 'Olay', price: 12.99, oldPrice: 17.99, image: 'skin-care/olay-ultra-moisture-shea-butter-body-wash', category: BODYCARE, rating: 4.51 }),
  offer({ id: 4, name: 'Red Lipstick', brand: 'Chic Cosmetics', price: 12.99, oldPrice: 15.99, image: 'beauty/red-lipstick', category: MAKEUP, rating: 4.36 }),
  offer({ id: 8, name: "Dior J'adore", brand: 'Dior', price: 89.99, oldPrice: 110, image: "fragrances/dior-j'adore", category: FRAGRANCES, rating: 3.8 }),
  offer({ id: 120, name: 'Vaseline Men Body and Face Lotion', brand: 'Vaseline', price: 9.99, oldPrice: 12.5, image: 'skin-care/vaseline-men-body-and-face-lotion', category: SKINCARE, rating: 3.16 }),
  offer({ id: 1, name: 'Essence Mascara Lash Princess', brand: 'Essence', price: 9.99, oldPrice: 11.99, image: 'beauty/essence-mascara-lash-princess', category: MAKEUP, rating: 2.56 }),
  offer({ id: 3, name: 'Powder Canister', brand: 'Velvet Touch', price: 14.99, oldPrice: 17.5, image: 'beauty/powder-canister', category: MAKEUP, rating: 4.64 }),
  offer({ id: 10, name: 'Gucci Bloom Eau de', brand: 'Gucci', price: 79.99, oldPrice: 92, image: 'fragrances/gucci-bloom-eau-de', category: FRAGRANCES, rating: 2.74 }),
];
