import { Link } from "react-router-dom";
import { Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./ui/SocialIcons";
import NewsletterForm from "./NewsletterForm";
import { STORE_SOCIAL } from "../lib/social";
import { STORE_WHATSAPP } from "../lib/order";
import { openConsentSettings } from "../lib/analytics";

// Every link here goes to a page that exists. Privacy policy and terms are still placeholders
// (their pages are planned as a separate step).
const COLUMNS = [
  {
    title: "عن مكه",
    links: [
      { to: "/about", label: "عن الشركة" },
      { to: "/blog", label: "دليلك الجمالي" },
      { to: "/rate", label: "قيّمي تجربتك" },
      { to: "/contact", label: "تواصلي معنا" },
    ],
  },
  {
    title: "مكه بي",
    links: [
      { to: "/account", label: "حسابي" },
      { to: "/account/orders", label: "طلباتي" },
      { to: "/track-order", label: "تتبع الطلب" },
      { to: "/wishlist", label: "المفضلة" },
      { to: "/offers", label: "العروض والخصومات" },
      { to: "/rewards", label: "برنامج المكافآت" },
      { to: "/skin-quiz", label: "اختبار البشرة" },
    ],
  },
  {
    title: "المساعدة",
    links: [
      { to: "/contact", label: "خدمة العملاء" },
      { to: "/shipping", label: "الشحن والتوصيل" },
      { to: "/shipping#payment", label: "طرق الدفع" },
      { to: "/returnpolicy", label: "الإرجاع والاستبدال" },
      { to: "/faq", label: "الأسئلة الشائعة" },
    ],
  },
];

const linkClass = "hover:text-accent-600 active:text-accent-600 transition-colors";
const iconClass =
  "w-8 h-8 rounded-full bg-night-soft hover:bg-accent-600 active:bg-accent-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700/50";

export default function SephoraFooterCustom() {
  const whatsappUrl = `https://wa.me/${STORE_WHATSAPP}`;

  return (
    <footer dir="rtl" className="bg-night text-slate-300 font-sans pt-6 pb-8 text-right" >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" >

        <div className="flex justify-center pb-6">
         <Link to={`/rate`} className={linkClass}>اعطي انطباعك عن الموقع</Link>
        </div>

        {/* Top bar */}
        <div className=" grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 py-6 border-t border-b border-slate-800/80 text-xs ">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 group hover:text-accent-600 active:text-accent-600 transition-colors"
          >
            <div>
              <strong className="block text-white group-hover:text-accent-600 group-active:text-accent-600">محادثة خدمة العملاء</strong>
              <span className="text-slate-400 text-[11px]">كلمينا على واتساب</span>
            </div>
          </a>

          <a href="#mekka-messages" className="flex items-center gap-3 group hover:text-accent-600 active:text-accent-600 transition-colors">
            <div>
              <strong className="block text-white group-hover:text-accent-600 group-active:text-accent-600">رسائل مكه</strong>
              <span className="text-slate-400 text-[11px]">اشتركي الآن</span>
            </div>
          </a>
        </div>

        {/* Links + headline */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-10 border-b border-slate-800/80">

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 text-xs">
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title} style={{ lineHeight: '2' }}>
                <h3 className="text-white font-bold text-sm border-r-2 border-accent-600 pr-2">{col.title}</h3>
                <ul className="space-y-2 text-slate-300">
                  {col.links.map((l) => (
                    <li key={l.to + l.label}>
                      <Link to={l.to} className={linkClass}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            {/* Where we deliver */}
            <div>
              <h3 className="text-white font-bold text-sm border-r-2 border-accent-600 pr-2 ">المنطقة واللغة</h3>
              <div className="space-y-2 pt-2 ">
                <div className="w-full flex items-center justify-between text-xs py-1.5 px-2.5 rounded bg-night-soft border border-accent-600 text-white">
                  <span className="flex items-center gap-1.5 ">
                    <span aria-hidden="true">🇪🇬</span>
                    <span>مصر - العربية</span>
                  </span>
                  <span className="text-accent-600" aria-hidden="true">✓</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  بنوصّل لكل محافظات مصر.{' '}
                  <Link to="/shipping" className={`${linkClass} underline`}>تفاصيل الشحن</Link>
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-8 pt-4 lg:pt-0 lg:pr-8">
            <h2 className="text-3xl sm:text-4xl text-white leading-tight">
            عشان احنا هدفنا نكسب ثقتكم ونقدملك حل حقيقي بنختار المنتجات الاصليه المضمونه وكل ده بيتم تحت اشراف نخبه من دكاتره التجميل والمتخصصين<br />
              <span className="text-accent-600 font-bold animate-pulse">انضمي الينا الان</span>
            </h2>

            <div className="space-y-4 pt-4">
              <Link
                to="/register"
                className="w-full bg-accent-600 hover:bg-accent-700 active:bg-[#a81557] text-white text-xs font-bold py-2.5 px-6 rounded transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-md shadow-accent-600/20 flex items-center justify-center gap-2 group cursor-pointer "
              >
                <span>انضمي إلينا الآن</span>
                <span className="transition-transform duration-300 transform group-hover:-translate-x-1" aria-hidden="true">
                  ←
                </span>
              </Link>

              <NewsletterForm />
            </div>
          </div>

        </div>

        {/* Bottom: rights, legal links, socials */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-6 text-xs text-slate-400">

          <div className="text-center md:text-right ">
            <p className="p-2">© {new Date().getFullYear()} جميع الحقوق محفوظة لشركة مكه.</p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-300">
              <Link to="/privacy" className={`${linkClass} p-2`}>سياسة الخصوصية</Link>
              <Link to="/terms" className={linkClass}>الشروط والأحكام</Link>
              <button
                type="button"
                onClick={openConsentSettings}
                className="inline-flex items-center gap-1 hover:text-accent-600 active:text-accent-600 transition-colors cursor-pointer"
              >
                <span>خيارات الخصوصية</span>
                <span className="text-accent-600" aria-hidden="true">✓</span>
              </button>
            </div>
            <a href="tel:+201062773439" dir="ltr" className="text-slate-400 hover:text-accent-600 active:text-accent-600 transition-colors mr-2">+20 106 277 3439</a>
          </div>

          <div className="flex items-center gap-3 text-lg">
            <a href="tel:+201062773439" aria-label="اتصل بنا" className={iconClass}>
               <Phone className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
            </a>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="واتساب" className={iconClass}>
             <WhatsAppIcon className="text-[#25D366]" />
            </a>
            {STORE_SOCIAL.tiktok && (
              <a href={STORE_SOCIAL.tiktok} target="_blank" rel="noopener noreferrer" aria-label="تيك توك" className={iconClass}>
                <TikTokIcon className="text-[#99ffff]" />
              </a>
            )}
            <a href={STORE_SOCIAL.instagram} target="_blank" rel="noopener noreferrer" aria-label="إنستجرام" className={iconClass}>
              <InstagramIcon className="text-[#E4405F]" />
            </a>
            <a href={STORE_SOCIAL.facebook} target="_blank" rel="noopener noreferrer" aria-label="فيسبوك" className={iconClass}>
              <FacebookIcon className="text-[#1877F2]" />
            </a>
          </div>

        </div>

      </div>
      <p className="text-slate-400 text-center " style={{ marginTop: "20px" }}>developed by mohamed othman</p>
    </footer>
  );
}
