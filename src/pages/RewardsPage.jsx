import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gift, BadgePercent, ShoppingBag, Check, Copy } from 'lucide-react';
import Seo from '../components/Seo';
import { useAuth } from '../context/authContextValue';
import { useCart } from '../context/cartContextValue';
import { getRewardsProgram, getMyRewardsStatus, getRewardGifts, claimReward } from '../services/rewards';
import { isCancelled } from '../lib/api';
import { formatPrice } from '../lib/format';

// Display only: the server sends integer cents, this just shows them as money
const money = (cents) => formatPrice(cents / 100);

const dateFormatter = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
const formatDate = (v) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? dateFormatter.format(d) : '';
};

const STATUS_LABELS = {
  pending: 'في انتظار الدفع والاستلام',
  active: 'متاحة',
  used: 'اتستخدمت',
  voided: 'اتلغت بسبب مرتجع',
};

function Steps({ program }) {
  const steps = [
    { Icon: ShoppingBag, title: 'اتسوقي عادي', text: 'كل طلب بيتدفع ويوصلك بيتحسب في رصيدك.' },
    {
      Icon: Gift,
      title: program ? `كل ${money(program.thresholdCents)} = مكافأة` : 'افتحي مكافأة',
      text: 'كل ما مشترياتك توصل للمبلغ ده، بتفتحي مكافأة جديدة.',
    },
    {
      Icon: BadgePercent,
      title: 'اختاري اللي يعجبك',
      text: program?.discountLabel
        ? `هدية من القسم اللي بتشتري منه أكتر، أو ${program.discountLabel} على طلبك الجاي.`
        : 'هدية من القسم اللي بتشتري منه أكتر، أو خصم على طلبك الجاي.',
    },
  ];
  return (
    <ol className="grid gap-6 md:grid-cols-3">
      {steps.map(({ Icon, title, text }, i) => (
        <li key={title} className="relative rounded-[1.75rem] bg-white/85 p-7 text-center shadow-sm">
          <span className="absolute top-5 start-6 text-xs font-extrabold text-accent-600/60">0{i + 1}</span>
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-50 text-accent-600">
            <Icon className="h-7 w-7" aria-hidden="true" />
          </span>
          <h3 className="mt-5 text-lg font-extrabold text-gray-900">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">{text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Every number here is computed by the server; nothing is added or subtracted in the browser */
function Progress({ status }) {
  return (
    <div className="rounded-[2rem] bg-white/90 p-7 md:p-10 shadow-[0_30px_80px_-40px_rgba(30,60,50,0.45)]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-gray-500">مشترياتك المؤكدة</p>
          <p className="mt-1 text-3xl font-extrabold text-gray-900">{money(status.confirmedSpentCents)}</p>
          {status.cartCountedCents > 0 && (
            <p className="mt-1 text-xs text-gray-500">+ {money(status.cartCountedCents)} في سلتك دلوقتي</p>
          )}
        </div>
        {status.remainingCents > 0 ? (
          <p className="text-sm text-gray-600">
            باقي <strong className="text-accent-600">{money(status.remainingCents)}</strong> على مكافأتك الجاية
          </p>
        ) : (
          <p className="text-sm font-bold text-green-700">كملي طلبك وادفعيه عشان تاخدي مكافأتك</p>
        )}
      </div>
      <div
        className="mt-6 h-3 overflow-hidden rounded-full bg-gray-100"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={status.progressPercent}
        aria-label="التقدم نحو المكافأة الجاية"
      >
        <div
          className="h-full rounded-full bg-accent-600 transition-[width] duration-700"
          style={{ width: `${status.progressPercent}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-xs text-gray-500">
        <span>{money(status.progressCents)}</span>
        <span>{money(status.thresholdCents)}</span>
      </div>
      <p className="mt-4 text-xs text-gray-500">
        السلة بتتحسب هنا عشان تعرفي فاضل قد إيه، لكن المكافأة بتتأكد بعد ما الطلب يتدفع ويوصلك.
      </p>
    </div>
  );
}

function Chooser({ status, program, onClaimed }) {
  const [gifts, setGifts] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getRewardGifts({ signal: controller.signal })
      .then(setGifts)
      .catch((err) => {
        if (!isCancelled(err)) setGifts([]);
      });
    return () => controller.abort();
  }, []);

  const claim = async (choice, key) => {
    setBusy(key);
    setError('');
    try {
      onClaimed(await claimReward(choice));
    } catch {
      setError('مقدرناش نسجل اختيارك، جربي تاني.');
    } finally {
      setBusy('');
    }
  };

  return (
    <section aria-labelledby="choose-title" className="mt-10">
      <div className="text-center">
        <p className="text-xs font-bold tracking-[0.3em] text-accent-600">
          {status.available > 1 ? `عندك ${status.available} مكافآت جاهزة` : 'عندك مكافأة جاهزة'}
        </p>
        <h2 id="choose-title" className="mt-3 text-2xl md:text-3xl font-extrabold text-gray-900">
          اختاري مكافأتك
        </h2>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {program?.discountLabel && (
          <div className="lg:col-span-4 flex flex-col rounded-[1.75rem] bg-night p-8 text-white">
            <BadgePercent className="h-9 w-9 text-accent-400" aria-hidden="true" />
            <h3 className="mt-5 text-2xl font-extrabold">{program.discountLabel}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              على طلبك الجاي، لمرة واحدة
              {program.discountValidDays ? `، وصالح ${program.discountValidDays} يوم.` : '.'}
            </p>
            <button
              type="button"
              onClick={() => claim({ type: 'discount' }, 'discount')}
              disabled={Boolean(busy)}
              className="btn mt-8 w-full justify-center rounded-full bg-white py-3.5 text-gray-900 hover:bg-accent-50 disabled:opacity-60 cursor-pointer"
            >
              {busy === 'discount' ? 'جاري التسجيل...' : 'اختاري الخصم'}
            </button>
          </div>
        )}

        <div className="lg:col-span-8 rounded-[1.75rem] bg-white/90 p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-extrabold text-gray-900">أو هدية مجانية</h3>
            {status.favoriteCategory && (
              <p className="text-sm text-gray-500">مختارة من قسم {status.favoriteCategory.name} اللي بتحبيه</p>
            )}
          </div>

          {gifts === null ? (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-gray-100" />
              ))}
            </div>
          ) : gifts.length === 0 ? (
            <p className="mt-6 text-sm text-gray-500">مفيش هدايا متاحة دلوقتي.</p>
          ) : (
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {gifts.map((gift) => (
                <li key={gift.id} className="flex flex-col rounded-2xl border border-gray-100 p-3">
                  <div className="overflow-hidden rounded-xl bg-gray-50">
                    <img src={gift.product.thumbnail} alt="" loading="lazy" className="aspect-square w-full object-contain" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-gray-900 line-clamp-2">{gift.product.title}</p>
                  <p className="mt-1 text-xs font-bold text-green-700">مجاناً</p>
                  <button
                    type="button"
                    onClick={() => claim({ type: 'gift', gift_id: gift.id }, `gift-${gift.id}`)}
                    disabled={Boolean(busy)}
                    className="btn btn-primary mt-3 w-full justify-center text-sm disabled:opacity-60"
                  >
                    {busy === `gift-${gift.id}` ? 'جاري التسجيل...' : 'اختاري الهدية'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}
    </section>
  );
}

function Claimed({ result }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* the code stays visible to copy by hand */
    }
  };
  return (
    <section className="mt-10 rounded-[2rem] bg-white/90 p-8 md:p-10 text-center" role="status">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-white">
        <Check className="h-7 w-7" aria-hidden="true" />
      </span>
      {result.type === 'discount' && result.code ? (
        <>
          <h2 className="mt-5 text-2xl font-extrabold text-gray-900">كود الخصم بتاعك جاهز</h2>
          <button
            type="button"
            onClick={copy}
            className="mx-auto mt-5 flex items-center gap-3 rounded-full border-2 border-dashed border-accent-600 px-6 py-3 font-mono text-lg font-extrabold text-accent-600 cursor-pointer"
            dir="ltr"
          >
            {result.code}
            {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
          </button>
          <p className="mt-4 text-sm text-gray-600">
            لمرة واحدة ومربوط بحسابك{result.expiresAt ? `، صالح لحد ${formatDate(result.expiresAt)}` : ''}.
          </p>
        </>
      ) : (
        <>
          <h2 className="mt-5 text-2xl font-extrabold text-gray-900">هديتك محجوزة</h2>
          <p className="mt-3 text-gray-600">
            <strong>{result.title}</strong> هتتضاف مجاناً لطلبك، وبتتأكد بعد الدفع والاستلام.
          </p>
        </>
      )}
      <Link to="/all-products" className="btn btn-primary mt-7">
        كملي تسوق
      </Link>
    </section>
  );
}

export default function RewardsPage() {
  const { user, ready } = useAuth();
  const { items } = useCart();
  const [program, setProgram] = useState(undefined);
  const [status, setStatus] = useState(undefined);
  const [claimed, setClaimed] = useState(null);

  // Only ids and quantities go to the server; it prices them itself
  const cartKey = items.map((i) => `${i.productId}:${i.quantity}`).join(',');
  const cartItems = useMemo(
    () => items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartKey]
  );

  useEffect(() => {
    const controller = new AbortController();
    getRewardsProgram({ signal: controller.signal })
      .then(setProgram)
      .catch((err) => {
        if (!isCancelled(err)) setProgram(null);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!ready || !user) return undefined;
    const controller = new AbortController();
    getMyRewardsStatus({ signal: controller.signal, cartItems })
      .then(setStatus)
      .catch((err) => {
        if (!isCancelled(err)) setStatus(null);
      });
    return () => controller.abort();
  }, [ready, user, cartItems, claimed]);

  return (
    <div className="min-h-[70vh] bg-gradient-to-b from-brand-light to-brand-500">
      <Seo
        title="برنامج المكافآت"
        description="مع كل مبلغ تشتريه من مكه ستور تفتحي مكافأة: هدية مجانية من قسمك المفضل أو خصم على طلبك الجاي."
        path="/rewards"
      />

      <div className="container-page py-10 md:py-16">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.3em] text-accent-600">برنامج مكافآت مكه</p>
          <h1 className="mt-3 text-display leading-[1.5] text-gray-900">كل ما تتسوقي أكتر، بنهاديكي أكتر</h1>
          <span aria-hidden="true" className="mx-auto mt-5 block h-px w-16 bg-accent-600/60" />
          <p className="mt-5 leading-relaxed text-gray-600">
            مكافآت حقيقية على مشترياتك، تختاريها بنفسك: هدية من المنتجات اللي بتحبيها أو خصم على طلبك الجاي.
          </p>
        </header>

        <div className="mt-12">
          {program === undefined ? (
            <div className="grid gap-6 md:grid-cols-3" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-48 animate-pulse rounded-[1.75rem] bg-white/60" />
              ))}
            </div>
          ) : (
            <Steps program={program} />
          )}
        </div>

        <div className="mt-12">
          {!ready ? null : !user ? (
            <div className="rounded-[2rem] bg-white/90 p-8 text-center">
              <h2 className="text-xl font-extrabold text-gray-900">سجلي دخولك عشان تشوفي رصيدك ومكافآتك</h2>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link to="/login" className="btn btn-primary">تسجيل الدخول</Link>
                <Link to="/register" className="btn btn-outline">حساب جديد</Link>
              </div>
            </div>
          ) : status === undefined ? (
            <div className="h-40 animate-pulse rounded-[2rem] bg-white/60" aria-hidden="true" />
          ) : !status ? (
            <p className="rounded-[2rem] bg-white/80 p-8 text-center font-bold text-gray-700">
              رصيدك هيظهر هنا قريباً.
            </p>
          ) : (
            <>
              <Progress status={status} />
              {claimed ? (
                <Claimed result={claimed} />
              ) : (
                status.available > 0 && <Chooser status={status} program={program} onClaimed={setClaimed} />
              )}

              {status.history.length > 0 && (
                <section aria-labelledby="history-title" className="mt-10">
                  <h2 id="history-title" className="text-lg font-extrabold text-gray-900">مكافآتك</h2>
                  <ul className="mt-4 divide-y divide-gray-900/10 rounded-2xl bg-white/80">
                    {status.history.map((h) => (
                      <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
                        <span className="flex items-center gap-3 font-bold text-gray-900">
                          {h.type === 'gift' ? (
                            <Gift className="h-5 w-5 text-accent-600" aria-hidden="true" />
                          ) : (
                            <BadgePercent className="h-5 w-5 text-accent-600" aria-hidden="true" />
                          )}
                          {h.title}
                        </span>
                        <span className="text-gray-500">
                          {STATUS_LABELS[h.status] || ''} {formatDate(h.createdAt) && `· ${formatDate(h.createdAt)}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>

        <section aria-labelledby="terms-title" className="mx-auto mt-14 max-w-3xl text-sm text-gray-700">
          <h2 id="terms-title" className="font-extrabold text-gray-900">شروط البرنامج</h2>
          <ul className="mt-3 list-disc space-y-1.5 ps-5 leading-relaxed">
            <li>بتتحسب الطلبات اللي اتدفعت واتسلمت بس، والدفع عند الاستلام بيتحسب بعد ما المندوب يأكد الدفع.</li>
            <li>الهدية بتوصلك مع طلبك، ولو الطلب اترفض أو اترجع أو المرتجع نزّله تحت المبلغ المطلوب، الهدية بترجع مع شركة الشحن.</li>
            <li>كل مكافأة بتتاخد مرة واحدة: هدية أو خصم، مش الاتنين.</li>
            <li>كود الخصم مربوط بحسابك ولمرة واحدة، ومايتجمعش مع كوبونات تانية.</li>
            <li>المكافآت مش مرتبطة بالتقييمات بأي شكل.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
