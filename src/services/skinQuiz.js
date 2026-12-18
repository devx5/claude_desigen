import { api } from '../lib/api';
import { getProducts, normalizeProduct } from './products';
import { buildRoutine, guessRoutineStep, resolvedSkinType } from '../lib/skinQuiz';

/**
 * Products for a skin quiz routine.
 *
 * Backend (planned, needs approval): POST /api/v1/skin-quiz/recommendations
 *   body:     { skin_type, concerns: [], safety: [], routine, budget }
 *   response: { data: { steps: [ { key: 'cleanser', products: [product, ...] }, ... ] } }
 * The server picks and ranks the products from real data (routine_step, concerns, ingredients, stock, prices).
 * Flip ENDPOINT_READY to true when it exists; nothing else changes in the UI.
 *
 * Until then the browser does a simple version from the product list.
 */
const ENDPOINT_READY = false;
const ALTERNATIVES = 2;

function payload(answers) {
  return {
    skin_type: resolvedSkinType(answers),
    concerns: answers.concerns || [],
    safety: (answers.safety || []).filter((s) => s !== 'none'),
    routine: answers.routine || 'simple',
    budget: answers.budget || 'mid',
  };
}

const pick = (list) => ({ main: list[0] || null, alternatives: list.slice(1, 1 + ALTERNATIVES) });

async function fromBackend(answers, signal) {
  const { data } = await api.post('/skin-quiz/recommendations', payload(answers), { signal });
  const steps = data?.data?.steps ?? data?.steps ?? [];
  return Object.fromEntries(
    steps.map((s) => [s.key, pick((s.products || []).map(normalizeProduct).filter(Boolean))])
  );
}

async function fromProductList(answers, signal) {
  const routine = buildRoutine(answers);
  const skinType = routine.skinType;
  const products = await getProducts({ signal, params: { category: 'skincare', skin_type: skinType, limit: 100 } });

  const fits = products.filter((p) => {
    if (p.categorySlug !== 'skincare' && p.parentCategorySlug !== 'skincare') return false;
    if (p.inStock === false) return false;
    if (p.skinType && p.skinType !== 'all' && p.skinType !== skinType) return false;
    const text = `${p.title} ${p.description}`.toLowerCase();
    return !routine.avoidWords.some((w) => text.includes(w));
  });

  const byStep = {};
  routine.steps.forEach(({ key }) => {
    const list = fits.filter((p) => guessRoutineStep(p) === key);
    // In budget first, then best rated
    list.sort(
      (a, b) =>
        Number(a.price > routine.budgetMax) - Number(b.price > routine.budgetMax) || (b.rating || 0) - (a.rating || 0)
    );
    byStep[key] = pick(list);
  });
  return byStep;
}

/** { cleanser: { main, alternatives }, ... } for the steps of the routine. */
export function getRoutineProducts(answers, { signal } = {}) {
  return ENDPOINT_READY ? fromBackend(answers, signal) : fromProductList(answers, signal);
}
