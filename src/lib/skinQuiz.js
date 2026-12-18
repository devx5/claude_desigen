// Skin quiz: questions, answers in the URL, and the routine they lead to. Pure data and functions (no React).
//
// Change a question or an option here and the quiz page, the home banner and the result follow.
// The result URL holds the answers, so a result can be refreshed, shared and bookmarked:
//   /skin-quiz/result?skin_type=oily&concerns=acne,pores&safety=none&routine=full&budget=mid
//
// The product picking belongs to the backend (services/skinQuiz.js). The guidance below
// (steps, what to look for, what to avoid) is general cosmetic advice, not medical advice.

export const QUIZ_STORAGE_KEY = 'mk_skin_quiz_v1';

export const QUESTIONS = [
  {
    id: 'skin_type',
    title: 'إيه نوع بشرتك؟',
    hint: 'لو مش متأكدة، اختاري "مش متأكدة" وهنساعدك نحدده.',
    type: 'single',
    options: [
      { value: 'oily', label: 'دهنية', note: 'لمعة في الوش كله خلال اليوم' },
      { value: 'dry', label: 'جافة', note: 'شد أو تقشر، خصوصاً بعد الغسيل' },
      { value: 'combination', label: 'مختلطة', note: 'لمعة في الجبهة والأنف بس' },
      { value: 'sensitive', label: 'حساسة', note: 'احمرار أو حرقان بسهولة' },
      { value: 'normal', label: 'عادية', note: 'متوازنة ومن غير مشاكل واضحة' },
      { value: 'unsure', label: 'مش متأكدة', note: 'هنسألك سؤال واحد يحدده' },
    ],
  },
  {
    id: 'skin_test',
    title: 'بعد ما تغسلي وشك بساعتين، بتحسي بإيه؟',
    hint: 'من غير ما تحطي أي كريم.',
    type: 'single',
    showIf: (a) => a.skin_type === 'unsure',
    options: [
      { value: 'oily', label: 'لمعة في الوش كله' },
      { value: 'combination', label: 'لمعة في الجبهة والأنف بس' },
      { value: 'dry', label: 'شد أو جفاف' },
      { value: 'sensitive', label: 'احمرار أو حكة' },
      { value: 'normal', label: 'مرتاحة ومفيش حاجة' },
    ],
  },
  {
    id: 'concerns',
    title: 'إيه أكتر حاجة عايزة تحسنيها؟',
    hint: 'اختاري لحد اختيارين.',
    type: 'multi',
    max: 2,
    options: [
      { value: 'acne', label: 'الحبوب والرؤوس السودا' },
      { value: 'dryness', label: 'الجفاف وفقدان النضارة' },
      { value: 'pigmentation', label: 'التصبغات والهالات' },
      { value: 'pores', label: 'المسام الواسعة' },
      { value: 'aging', label: 'الخطوط الرفيعة' },
      { value: 'redness', label: 'الاحمرار والتهيج' },
    ],
  },
  {
    id: 'safety',
    title: 'فيه حاجة لازم ناخد بالنا منها؟',
    hint: 'عشان نستبعد مكونات مش مناسبة ليكي.',
    type: 'multi',
    exclusive: 'none',
    options: [
      { value: 'pregnant', label: 'حامل أو بترضعي' },
      { value: 'reactive', label: 'بشرتي بتتحسس من منتجات كتير' },
      { value: 'none', label: 'لا، مفيش' },
    ],
  },
  {
    id: 'routine',
    title: 'تحبي روتينك يبقى عامل إزاي؟',
    type: 'single',
    options: [
      { value: 'simple', label: 'بسيط', note: '3 خطوات: غسول، مرطب، واقي شمس' },
      { value: 'full', label: 'كامل', note: '5 خطوات: غسول، تونر، سيروم، مرطب، واقي شمس' },
    ],
  },
  {
    id: 'budget',
    title: 'ميزانيتك للمنتج الواحد تقريباً؟',
    type: 'single',
    options: [
      { value: 'economy', label: 'اقتصادية', note: 'لحد 300 ج.م' },
      { value: 'mid', label: 'متوسطة', note: 'من 300 لـ 700 ج.م' },
      { value: 'premium', label: 'مفتوحة', note: 'أكتر من 700 ج.م' },
    ],
  },
];

// Max price per product for each budget (EGP). Used only by the frontend fallback; the backend owns prices.
export const BUDGET_MAX = { economy: 300, mid: 700, premium: Infinity };

const QUESTION_BY_ID = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
const MULTI = new Set(QUESTIONS.filter((q) => q.type === 'multi').map((q) => q.id));

/** The questions to ask for the answers so far (skips the ones whose showIf is false). */
export function visibleQuestions(answers) {
  return QUESTIONS.filter((q) => !q.showIf || q.showIf(answers));
}

export function isAnswered(question, answers) {
  const v = answers[question.id];
  return question.type === 'multi' ? Array.isArray(v) && v.length > 0 : Boolean(v);
}

/** The skin type the quiz settled on ("unsure" resolved by the follow-up question). */
export function resolvedSkinType(answers) {
  return answers.skin_type === 'unsure' ? answers.skin_test || '' : answers.skin_type || '';
}

export function isComplete(answers) {
  return visibleQuestions(answers).every((q) => isAnswered(q, answers));
}

/** Answers -> URL query. Only known options are kept. */
export function answersToSearch(answers) {
  const sp = new URLSearchParams();
  QUESTIONS.forEach((q) => {
    const v = answers[q.id];
    if (MULTI.has(q.id) ? v?.length : v) sp.set(q.id, MULTI.has(q.id) ? v.join(',') : v);
  });
  return sp.toString();
}

/** URL query -> answers. Anything not in the options list is dropped (the URL is user input). */
export function answersFromSearch(search) {
  const sp = new URLSearchParams(search);
  const answers = {};
  QUESTIONS.forEach((q) => {
    const raw = sp.get(q.id);
    if (!raw) return;
    const allowed = new Set(q.options.map((o) => o.value));
    if (q.type === 'multi') {
      const list = [...new Set(raw.split(',').map((s) => s.trim()))].filter((s) => allowed.has(s)).slice(0, q.max || 10);
      if (list.length) answers[q.id] = list;
    } else if (allowed.has(raw)) {
      answers[q.id] = raw;
    }
  });
  return answers;
}

export function optionLabel(questionId, value) {
  return QUESTION_BY_ID[questionId]?.options.find((o) => o.value === value)?.label || value;
}

// ---------- Routine ----------

export const ROUTINE_STEPS = {
  cleanser: { title: 'غسول', when: 'صباحاً ومساءً', how: 'دلّكيه على وش مبلول دقيقة كاملة واشطفيه بمية فاترة.' },
  toner: { title: 'تونر', when: 'صباحاً ومساءً', how: 'بعد الغسول على قطنة أو بإيدك، من غير فرك.' },
  serum: { title: 'سيروم', when: 'مساءً (أو صباحاً لو فيتامين C)', how: '2 لـ 3 نقط على بشرة ناشفة قبل المرطب.' },
  moisturizer: { title: 'مرطب', when: 'صباحاً ومساءً', how: 'كمية قد حبة البسلة للوش والرقبة.' },
  sunscreen: { title: 'واقي شمس', when: 'صباحاً، وجددي كل ساعتين في الشمس', how: 'آخر خطوة الصبح، حوالي طول صباعين للوش.' },
};

const STEPS_BY_ROUTINE = {
  simple: ['cleanser', 'moisturizer', 'sunscreen'],
  full: ['cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen'],
};

// What to look for, per skin type (texture) and per concern (actives).
const SKIN_TYPE_TIPS = {
  oily: { cleanser: 'غسول جل أو رغوة خفيف', moisturizer: 'مرطب جل خفيف خالي من الزيوت', sunscreen: 'واقي بلمسة مطفية (Matte)' },
  dry: { cleanser: 'غسول كريمي لطيف من غير صابون', moisturizer: 'كريم غني بالسيراميد', sunscreen: 'واقي مرطب' },
  combination: { cleanser: 'غسول جل لطيف', moisturizer: 'مرطب خفيف متوازن', sunscreen: 'واقي خفيف غير دهني' },
  sensitive: { cleanser: 'غسول لطيف من غير عطور', moisturizer: 'مرطب مهدئ من غير عطور', sunscreen: 'واقي معدني (زنك أو تيتانيوم)' },
  normal: { cleanser: 'غسول لطيف', moisturizer: 'مرطب خفيف', sunscreen: 'واقي واسع المدى SPF 30 أو أكتر' },
};

const CONCERN_ACTIVES = {
  acne: { look: ['حمض الساليسيليك (BHA)', 'نياسيناميد', 'زنك'], pregnancySafe: ['حمض الأزيليك', 'نياسيناميد'] },
  dryness: { look: ['هيالورونيك أسيد', 'سيراميد', 'جلسرين'] },
  pigmentation: { look: ['فيتامين C', 'نياسيناميد', 'حمض الأزيليك'], pregnancySafe: ['فيتامين C', 'حمض الأزيليك'] },
  pores: { look: ['نياسيناميد', 'حمض الساليسيليك (BHA)'], pregnancySafe: ['نياسيناميد'] },
  aging: { look: ['ريتينول', 'ببتيدات', 'فيتامين C'], pregnancySafe: ['ببتيدات', 'فيتامين C'] },
  redness: { look: ['سنتيلا (CICA)', 'بانثينول', 'حمض الأزيليك'] },
};

// Ingredients to keep out of the routine. Matched against product text by the frontend fallback;
// the backend should check real ingredient lists.
const AVOID = {
  pregnant: { label: 'ريتينول ومشتقاته، والساليسيليك بتركيز عالي', words: ['retinol', 'retinoid', 'retinal', 'tretinoin', 'salicylic', 'ريتينول', 'ساليسيليك'] },
  reactive: { label: 'العطور والكحول المجفف', words: ['fragrance', 'parfum', 'alcohol denat', 'عطر', 'كحول'] },
};

/**
 * The routine for a set of answers: steps in order, what to look for in each, and what to avoid.
 * Products are added later by services/skinQuiz.js.
 */
export function buildRoutine(answers) {
  const skinType = resolvedSkinType(answers) || 'normal';
  const concerns = answers.concerns || [];
  const safety = (answers.safety || []).filter((s) => s !== 'none');
  const pregnant = safety.includes('pregnant');
  const sensitive = skinType === 'sensitive' || safety.includes('reactive');

  const actives = [
    ...new Set(concerns.flatMap((c) => (pregnant && CONCERN_ACTIVES[c]?.pregnancySafe) || CONCERN_ACTIVES[c]?.look || [])),
  ];
  const typeTips = SKIN_TYPE_TIPS[skinType] || SKIN_TYPE_TIPS.normal;

  const steps = (STEPS_BY_ROUTINE[answers.routine] || STEPS_BY_ROUTINE.simple).map((key) => {
    const base = ROUTINE_STEPS[key];
    let lookFor = typeTips[key] || '';
    if (key === 'serum') lookFor = actives.length ? `سيروم فيه ${actives.slice(0, 2).join(' أو ')}` : 'سيروم هيالورونيك للترطيب';
    if (key === 'toner') lookFor = sensitive ? 'تونر مهدئ من غير كحول' : concerns.includes('acne') || concerns.includes('pores') ? 'تونر منظم للدهون' : 'تونر مرطب';
    if (key === 'moisturizer' && concerns.includes('dryness') && skinType !== 'dry') lookFor = 'مرطب فيه هيالورونيك وسيراميد';
    if (sensitive && key !== 'sunscreen' && !lookFor.includes('عطور')) lookFor += '، من غير عطور';
    return { key, ...base, lookFor };
  });

  return {
    skinType,
    concerns,
    steps,
    actives,
    avoid: safety.map((s) => AVOID[s]?.label).filter(Boolean),
    avoidWords: safety.flatMap((s) => AVOID[s]?.words || []),
    budgetMax: BUDGET_MAX[answers.budget] ?? Infinity,
  };
}

// Temporary bridge until products carry `routine_step` from the backend: guess the step from the name.
const STEP_WORDS = {
  cleanser: ['cleanser', 'face wash', 'facial wash', 'cleansing', 'غسول'],
  toner: ['toner', 'تونر'],
  serum: ['serum', 'ampoule', 'سيروم'],
  moisturizer: ['moisturizer', 'moisturiser', 'cream', 'lotion', 'gel cream', 'مرطب', 'كريم'],
  sunscreen: ['sunscreen', 'sun screen', 'spf', 'sunblock', 'واقي'],
};

export function guessRoutineStep(product) {
  if (product.routine_step) return product.routine_step;
  const text = `${product.title || ''}`.toLowerCase();
  // sunscreen first: "SPF moisturizer" is a sunscreen step
  return ['sunscreen', 'cleanser', 'toner', 'serum', 'moisturizer'].find((k) => STEP_WORDS[k].some((w) => text.includes(w))) || '';
}
