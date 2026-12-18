import makeupImg from '../assets/img/icon/mekup.webp';
import skinImg from '../assets/img/icon/skin.webp';
import hairImg from '../assets/img/icon/hairlogo.webp';
import acneImg from '../assets/img/icon/acne.webp';
import moistureImg from '../assets/img/icon/bodycare.webp';

/**
 * Test data in the exact JSON shape GET /api/v1/articles(/{slug}) will return.
 * Used only while ENDPOINT_READY is false in services/articles.js; delete this file when the API is live.
 * Product ids point at the current test catalog so the product links and cart work.
 */
const product = (id, name, price, image, slug, catName, rating) => ({
  id,
  name,
  main_image_url: image,
  price_cents: Math.round(price * 100),
  compare_at_price_cents: null,
  in_stock: true,
  rating,
  category: { slug, name: catName },
});

const CDN = 'https://cdn.dummyjson.com/product-images';
const MASCARA = product(1, 'Essence Mascara Lash Princess', 9.99, `${CDN}/beauty/essence-mascara-lash-princess/thumbnail.webp`, 'makeup', 'المكياج', 2.56);
const PALETTE = product(2, 'Eyeshadow Palette with Mirror', 19.99, `${CDN}/beauty/eyeshadow-palette-with-mirror/thumbnail.webp`, 'makeup', 'المكياج', 2.86);
const POWDER = product(3, 'Powder Canister', 14.99, `${CDN}/beauty/powder-canister/thumbnail.webp`, 'makeup', 'المكياج', 4.64);
const BODY_WASH = product(119, 'Olay Ultra Moisture Shea Butter Body Wash', 12.99, `${CDN}/skin-care/olay-ultra-moisture-shea-butter-body-wash/thumbnail.webp`, 'skincare', 'العناية بالبشرة', 4.51);
const LOTION = product(120, 'Vaseline Men Body and Face Lotion', 9.99, `${CDN}/skin-care/vaseline-men-body-and-face-lotion/thumbnail.webp`, 'skincare', 'العناية بالبشرة', 3.16);
const HAND_SOAP = product(118, 'Attitude Super Leaves Hand Soap', 8.99, `${CDN}/skin-care/attitude-super-leaves-hand-soap/thumbnail.webp`, 'skincare', 'العناية بالبشرة', 3.19);

export const SAMPLE_ARTICLES = [
  {
    id: 1,
    slug: 'daily-makeup-5-minutes',
    title: 'روتين المكياج اليومي في 5 دقائق',
    excerpt: 'إطلالة طبيعية ومرتبة كل يوم بخطوات قليلة: بشرة موحدة، لمسة لون على الخدود، ورموش واضحة من غير مجهود.',
    cover_image_url: makeupImg,
    read_minutes: 4,
    published_at: '2026-12-15T10:00:00+02:00',
    is_featured: true,
    category: { slug: 'makeup', name: 'المكياج' },
    seo: { title: 'روتين المكياج اليومي في 5 دقائق', description: 'خطوات مكياج يومي طبيعي وسريع ومنتجات تساعدك توصلي لإطلالة مرتبة.' },
    body: [
      { type: 'paragraph', text: 'مش محتاجة ساعة قدام المراية عشان تطلعي مرتبة. الروتين ده معمول للأيام العادية: شغل، جامعة، أو مشوار سريع، ونتيجته طبيعية وبتفضل ثابتة لآخر اليوم.' },
      { type: 'heading', text: 'قبل ما تبدئي' },
      { type: 'paragraph', text: 'البشرة المرطبة بتمسك المكياج أحسن. حطي مرطب خفيف واستني دقيقة لحد ما يتشرب، وبعده واقي الشمس لو هتخرجي الصبح.' },
      { type: 'heading', text: 'الخطوات' },
      {
        type: 'steps',
        items: [
          'وحدي لون البشرة بكمية صغيرة من الكريم الملون أو الكونسيلر في الأماكن اللي محتاجاها بس.',
          'ثبتي منطقة الجبهة والأنف ببودرة شفافة عشان اللمعة ماتظهرش.',
          'لمسة بلاشر على أعلى الخدود ووزعيها لفوق ناحية الصدغ.',
          'طبقة ماسكرا واحدة من جذور الرموش لأطرافها.',
          'زبدة شفايف أو روج بلون قريب من لون شفايفك الطبيعي.',
        ],
      },
      { type: 'tip', text: 'لو بشرتك دهنية، خلي البودرة في جيبك وثبتي بيها نص اليوم بدل ما تحطي طبقة تانية من الكريم الملون.' },
      { type: 'heading', text: 'أخطاء بتبوظ الإطلالة' },
      { type: 'list', items: ['كريم أساس أفتح من لون رقبتك.', 'بودرة كتير تحت العين بتبين الخطوط.', 'ماسكرا قديمة عدى عليها أكتر من 3 شهور.'] },
    ],
    products: [POWDER, MASCARA, PALETTE],
  },
  {
    id: 2,
    slug: 'combination-skin-summer-routine',
    title: 'روتين البشرة المختلطة في أيام الصيف',
    excerpt: 'الخطوات والمنتجات الأساسية اللي تحافظ على ترطيب بشرتك ونقائها طول اليوم.',
    cover_image_url: skinImg,
    read_minutes: 3,
    published_at: '2026-12-10T10:00:00+02:00',
    is_featured: false,
    category: { slug: 'skincare', name: 'العناية بالبشرة' },
    seo: null,
    body: [
      { type: 'paragraph', text: 'البشرة المختلطة بتبقى دهنية في الجبهة والأنف والدقن، وعادية أو جافة في الخدود. السر إنك تعامليها كمنطقتين مش منطقة واحدة.' },
      { type: 'heading', text: 'الصبح' },
      { type: 'steps', items: ['غسول جل لطيف.', 'مرطب خفيف بقوام جل.', 'واقي شمس SPF 30 أو أعلى.'] },
      { type: 'heading', text: 'بالليل' },
      { type: 'steps', items: ['غسول لطيف لشيل الواقي والمكياج.', 'سيروم نياسيناميد للمسام واللمعة.', 'مرطب، وزودي كمية على الخدود لو جافة.'] },
      { type: 'tip', text: 'ماسك طين مرة في الأسبوع على المنطقة الدهنية بس، مش على الوش كله.' },
    ],
    products: [BODY_WASH, LOTION],
  },
  {
    id: 3,
    slug: 'natural-oils-split-ends',
    title: 'أفضل الزيوت الطبيعية لعلاج تقصف الشعر',
    excerpt: 'إزاي تستخدمي زيت الأرجان وجوز الهند صح عشان شعر لامع وصحي ومن غير هيشان.',
    cover_image_url: hairImg,
    read_minutes: 4,
    published_at: '2026-12-05T10:00:00+02:00',
    is_featured: false,
    category: { slug: 'haircare', name: 'العناية بالشعر' },
    seo: null,
    body: [
      { type: 'paragraph', text: 'الزيوت مش بتصلح الأطراف المتقصفة بعد ما تتقصف، لكنها بتحمي الشعر وتقلل التقصف الجديد وبتديه لمعة.' },
      { type: 'heading', text: 'مين يناسب مين' },
      { type: 'list', items: ['زيت الأرجان: خفيف ومناسب للشعر الناعم والمصبوغ.', 'زيت جوز الهند: تقيل ومناسب للشعر الجاف والكيرلي.', 'زيت الجوجوبا: قريب من زيوت فروة الراس الطبيعية.'] },
      { type: 'heading', text: 'طريقة الاستخدام' },
      { type: 'steps', items: ['قطرتين بس على أطراف الشعر وهو مبلول.', 'مرة في الأسبوع حمام زيت قبل الغسيل بساعة.', 'قصي الأطراف كل 8 لـ 10 أسابيع.'] },
      { type: 'tip', text: 'ماتحطيش الزيت على فروة الراس لو بتميل للدهون، خليه على الأطوال والأطراف.' },
    ],
    products: [],
  },
  {
    id: 4,
    slug: 'acne-routine-basics',
    title: 'حبوب البشرة: روتين بسيط يفرق من أول شهر',
    excerpt: 'المكونات اللي بتفرق فعلاً مع الحبوب، وترتيب استخدامها، وإمتى لازم تروحي لدكتور جلدية.',
    cover_image_url: acneImg,
    read_minutes: 5,
    published_at: '2026-11-28T10:00:00+02:00',
    is_featured: false,
    category: { slug: 'skincare', name: 'العناية بالبشرة' },
    seo: null,
    body: [
      { type: 'paragraph', text: 'الحبوب ليها أسباب كتير، والروتين الصح بيقلل الجديد منها ويهدي اللي موجود. الصبر هنا مهم: أي مكون محتاج 6 لـ 8 أسابيع عشان تشوفي نتيجته.' },
      { type: 'heading', text: 'مكونات تدوري عليها' },
      { type: 'list', items: ['حمض الساليسيليك: بينضف المسام من جوه.', 'النياسيناميد: بيهدي الاحمرار ويقلل الإفرازات.', 'البنزويل بيروكسايد بتركيز قليل: للحبوب الملتهبة.'] },
      { type: 'tip', text: 'ماتجربيش أكتر من منتج جديد في نفس الوقت، عشان لو حصل تهيج تعرفي سببه.' },
      { type: 'paragraph', text: 'لو الحبوب عميقة ومؤلمة أو بتسيب آثار، روحي لدكتور جلدية. الروتين بيساعد، لكنه مش بديل عن العلاج.' },
    ],
    products: [HAND_SOAP, LOTION],
  },
  {
    id: 5,
    slug: 'winter-moisture-routine',
    title: 'ترطيب الشتا: إزاي بشرتك ماتنشفش',
    excerpt: 'تغييرات بسيطة في روتينك مع أول برد تحمي بشرتك من الشد والتقشير.',
    cover_image_url: moistureImg,
    read_minutes: 3,
    published_at: '2026-11-20T10:00:00+02:00',
    is_featured: false,
    category: { slug: 'bodycare', name: 'العناية بالجسم' },
    seo: null,
    body: [
      { type: 'paragraph', text: 'الجو البارد والتدفئة بيسحبوا الرطوبة من البشرة. مش محتاجة روتين جديد، محتاجة تعدلي في القوام بس.' },
      { type: 'steps', items: ['غسول كريمي بدل الجل.', 'رطبي على بشرة لسه فيها مية بعد الشاور.', 'كريم أتقل بالليل، وزبدة شفايف طول اليوم.'] },
      { type: 'tip', text: 'المية السخنة جداً بتنشف البشرة أكتر، خليها دافية.' },
    ],
    products: [BODY_WASH, LOTION],
  },
  {
    // Scheduled: hidden until its date, to show articles that publish themselves
    id: 6,
    slug: 'fragrance-layering-guide',
    title: 'إزاي تخلي ريحة البرفان تعيش طول اليوم',
    excerpt: 'أماكن الرش الصح وطريقة الطبقات اللي بتطول ثبات العطر.',
    cover_image_url: makeupImg,
    read_minutes: 3,
    published_at: '2027-01-05T10:00:00+02:00',
    is_featured: false,
    category: { slug: 'fragrances', name: 'العطور' },
    seo: null,
    body: [{ type: 'paragraph', text: 'قريباً.' }],
    products: [],
  },
];
