import { Link } from 'react-router-dom';
import { Truck, Heart, Gift, ShieldCheck } from 'lucide-react';
import logo from '../../assets/img/logo.webp';
import Seo from '../Seo';

const PERKS = [
  { icon: Truck, title: 'تابع طلباتك لحظة بلحظة', text: 'كل طلباتك وحالتها في مكان واحد.' },
  { icon: Heart, title: 'المفضلة على كل أجهزتك', text: 'احفظ اللي عاجبك وارجعله من أي مكان.' },
  { icon: Gift, title: 'عروض وخصومات للأعضاء', text: 'أول من يعرف بالعروض والكوبونات.' },
];

/** Split screen on desktop (brand panel + form), form only on mobile */
export default function AuthLayout({ title, subtitle, seoTitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-brand-light to-brand-500 px-4 py-8 sm:py-12 flex items-center" dir="rtl">
      <Seo title={seoTitle || title} description="سجّل دخولك أو اعمل حساب في مكه ستور." noindex />

      <div className="w-full max-w-5xl mx-auto grid lg:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Brand panel (desktop) */}
        <aside className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-brand-600 via-brand-700 to-night p-10 text-white relative overflow-hidden">
          <div aria-hidden="true" className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-accent-500/25 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-28 -right-20 w-80 h-80 rounded-full bg-brand-300/20 blur-3xl" />

          <Link to="/" className="relative flex items-center gap-2 w-fit">
            <img src={logo} alt="" className="w-11 h-11 rounded-xl bg-white/95 p-1" />
            <span className="text-xl font-extrabold">مكه ستور</span>
          </Link>

          <div className="relative">
            <h2 className="text-3xl font-extrabold leading-snug mb-3">جمالك يبدأ بعناية حقيقية</h2>
            <p className="text-white/75 text-sm mb-8">منتجات أصلية 100٪ وتوصيل لكل المحافظات.</p>
            <ul className="space-y-5">
              {PERKS.map(({ icon: Icon, title: t, text }) => (
                <li key={t} className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-accent-300" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-bold text-sm">{t}</span>
                    <span className="block text-xs text-white/65 mt-0.5">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative flex items-center gap-2 text-xs text-white/60">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            بياناتك مشفرة ومش بنشاركها مع أي حد.
          </p>
        </aside>

        {/* Form */}
        <main className="p-6 sm:p-10 flex flex-col justify-center">
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-6 w-fit">
            <img src={logo} alt="" className="w-9 h-9 rounded-lg" />
            <span className="font-extrabold text-gray-900">مكه ستور</span>
          </Link>

          <h1 className="text-2xl sm:text-[1.7rem] font-extrabold text-gray-900">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-1.5 mb-6">{subtitle}</p>}

          {children}

          {footer && <div className="mt-6 pt-6 border-t border-gray-100 text-center text-sm text-gray-600">{footer}</div>}
        </main>
      </div>
    </div>
  );
}
