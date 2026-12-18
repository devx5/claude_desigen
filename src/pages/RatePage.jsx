import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Gift } from 'lucide-react';
import Seo from '../components/Seo';
import AddReviewForm from '../components/rate/AddReviewForm';
import { Stars } from '../components/rate/ReviewCard';
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from '../components/ui/SocialIcons';
import { getGoogleRating } from '../services/storeRating';
import { getRewardsProgram } from '../services/rewards';
import { isCancelled } from '../lib/api';
import { formatPrice } from '../lib/format';
import { STORE_SOCIAL } from '../lib/social';

function GoogleMark({ className = '' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

const CHANNELS = [
  { href: STORE_SOCIAL.whatsapp, label: 'واتساب', Icon: WhatsAppIcon },
  { href: STORE_SOCIAL.instagram, label: 'إنستجرام', Icon: InstagramIcon },
  { href: STORE_SOCIAL.facebook, label: 'فيسبوك', Icon: FacebookIcon },
];

export default function RatePage() {
  const [google, setGoogle] = useState({ loading: true, data: null });
  const [program, setProgram] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getGoogleRating({ signal: controller.signal })
      .then((data) => setGoogle({ loading: false, data }))
      .catch((err) => {
        if (!isCancelled(err)) setGoogle({ loading: false, data: null });
      });
    getRewardsProgram({ signal: controller.signal })
      .then(setProgram)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const g = google.data;

  return (
    <div className="min-h-[70vh] bg-gradient-to-b from-brand-light to-brand-500">
      <Seo
        title="قيّمي تجربتك"
        description="شاركينا رأيك في مكه ستور على Google وعلى موقعنا، رأيك بيساعد غيرك يختار بثقة."
        path="/rate"
      />

      <div className="container-page py-10 md:py-16">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.3em] text-accent-600">تقييمات مكه ستور</p>
          <h1 className="mt-3 text-display text-gray-900">قيّمي تجربتك مع مكه ستور</h1>
          <span aria-hidden="true" className="mx-auto mt-5 block h-px w-16 bg-accent-600/60" />
          <p className="mt-5 leading-relaxed text-gray-600">
            تقييمك على Google بيساعد بنات كتير يلاقونا لما يدوروا على منتجاتهم، وتقييمك على موقعنا بيظهر لكل زوارنا.
          </p>
        </header>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-12">
          {/* Google */}
          <section aria-labelledby="google-title" className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] bg-white/90 p-8 text-center shadow-[0_30px_80px_-40px_rgba(30,60,50,0.45)] ring-1 ring-white/70 md:p-10">
              <GoogleMark className="mx-auto h-12 w-12" />
              <h2 id="google-title" className="mt-5 text-2xl font-extrabold text-gray-900">
                قيّمينا على Google
              </h2>

              {google.loading ? (
                <div className="mx-auto mt-5 h-10 w-40 animate-pulse rounded-lg bg-gray-100" aria-hidden="true" />
              ) : g?.count > 0 ? (
                <div className="mt-5">
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-4xl font-extrabold text-gray-900">{g.rating}</span>
                    <Stars value={g.rating} size="w-6 h-6" />
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    من {g.count} تقييم على Google

                  </p>
                </div>
              ) : null}

              <p className="mt-5 text-sm leading-relaxed text-gray-600">
                دقيقة واحدة منك بتفرق معانا جداً، وبتساعد غيرك يعرف إن منتجاتنا أصلية.
              </p>

              {g?.reviewUrl ? (
                <a
                  href={g.reviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary mt-7 w-full justify-center rounded-full py-4"
                >
                  اكتبي تقييمك على Google
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                !google.loading && (
                  <p className="mt-7 rounded-full bg-gray-100 px-5 py-3 text-sm font-bold text-gray-500">
                    صفحتنا على Google قريباً
                  </p>
                )
              )}
            </div>

            {/* Rewards teaser: rewards come from spending, never from reviews */}
            {program && (
              <Link
                to="/rewards"
                className="group mt-6 flex items-center gap-4 rounded-2xl bg-white/70 p-5 transition-colors hover:bg-white"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-600">
                  <Gift className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-extrabold text-gray-900">برنامج مكافآت مكه</span>
                  <span className="block text-sm text-gray-600">
                    مع كل {formatPrice(program.threshold)} مشتريات، اختاري هدية أو خصم.
                  </span>
                </span>
                <span aria-hidden="true" className="ms-auto text-accent-600 transition-transform group-hover:-translate-x-1">←</span>
              </Link>
            )}
          </section>

          {/* Site review: shows in the home page reviews section after moderation */}
          <section aria-label="قيّمي موقعنا" className="lg:col-span-7">
            <AddReviewForm />
          </section>
        </div>

        <section aria-labelledby="channels-title" className="mt-16 text-center">
          <h2 id="channels-title" className="text-lg font-extrabold text-gray-900">
            عندك ملاحظة أو مشكلة؟ كلمينا مباشرة
          </h2>
          <ul className="mt-5 flex justify-center gap-4">
            {CHANNELS.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-gray-800 shadow-sm transition-colors hover:bg-accent-600 hover:text-white"
                >
                  <Icon className="h-6 w-6" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
