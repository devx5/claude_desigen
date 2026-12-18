import { useMemo } from 'react';
import { ExternalLink, Globe, MessageCircle, Sparkles } from 'lucide-react';
import { buildWhatsAppLink, sanitizeExternalUrl } from './ReviewHelpers';

export default function ReachChannels({ config }) {
  const safeConfig = config && typeof config === 'object' ? config : {};

  const whatsappDirectUrl = useMemo(() => {
    const cleanBrand = String(safeConfig.brandName || 'المتجر').trim().slice(0, 80);
    const welcomeMessage = `مرحباً ${cleanBrand}، حابب أتواصل معاكم بخصوص الطلبات أو الاستفسارات.`;
    return buildWhatsAppLink(safeConfig.whatsappNumber, welcomeMessage);
  }, [safeConfig.whatsappNumber, safeConfig.brandName]);

  const reachChannels = useMemo(
    () => [
      {
        id: 'store',
        title: 'المتجر الإلكتروني / الموقع',
        subtitle: 'تصفح المنتجات واطلب أونلاين',
        href: sanitizeExternalUrl(safeConfig.storeUrl, '#'),
        badgeBg: 'bg-amber-100 text-amber-800',
        hoverClass: 'hover:bg-amber-50/80 hover:border-amber-200',
        icon: <Globe className="w-5 h-5" />,
      },
      {
        id: 'instagram',
        title: 'إنستغرام',
        subtitle: 'تابع جديدنا ومنشن تجربتك',
        href: sanitizeExternalUrl(safeConfig.instagramUrl, 'https://www.instagram.com'),
        badgeBg: 'bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white',
        hoverClass: 'hover:bg-pink-50/70 hover:border-pink-200',
        icon: <Sparkles className="w-5 h-5" />,
      },
      {
        id: 'tiktok',
        title: 'تيك توك',
        subtitle: 'شاهد فيديوهات وعروض البراند',
        href: sanitizeExternalUrl(safeConfig.tiktokUrl, 'https://www.tiktok.com'),
        badgeBg: 'bg-stone-900 text-white',
        hoverClass: 'hover:bg-stone-100/80 hover:border-stone-300',
        icon: <span className="text-sm font-black">TT</span>,
      },
      {
        id: 'facebook',
        title: 'صفحة فيسبوك',
        subtitle: 'تقييم وتوصية لمتابعينا',
        href: sanitizeExternalUrl(safeConfig.facebookUrl, 'https://www.facebook.com'),
        badgeBg: 'bg-blue-600 text-white',
        hoverClass: 'hover:bg-blue-50/70 hover:border-blue-200',
        icon: <span className="text-base font-black">f</span>,
      },
    ],
    [
      safeConfig.storeUrl,
      safeConfig.instagramUrl,
      safeConfig.tiktokUrl,
      safeConfig.facebookUrl,
    ]
  );

  return (
    <section aria-label="قنوات الوصول الأونلاين" className="space-y-3">
      <div className="relative flex items-center py-3">
        <div className="flex-grow border-t border-stone-200/80" />
        <span className="px-3 text-xs sm:text-sm font-bold text-stone-500">
          قنوات الوصول والتواصل الأونلاين
        </span>
        <div className="flex-grow border-t border-stone-200/80" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {reachChannels.map((item) => (
          <a
            key={item.id}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-between p-4 rounded-2xl bg-stone-50/90 border border-stone-200/80 transition group active:scale-[0.99] ${item.hoverClass}`}
          >
            <div className="flex items-center gap-3 text-right">
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${item.badgeBg}`}
              >
                {item.icon}
              </span>
              <div>
                <div className="text-sm font-bold text-stone-900">{item.title}</div>
                <div className="text-xs text-stone-500">{item.subtitle}</div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-stone-400 group-hover:text-stone-700 shrink-0 transition" />
          </a>
        ))}
      </div>

      <div className="py-5">
        {whatsappDirectUrl ? (
          <a
            href={whatsappDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200/80 transition group active:scale-[0.99]"
          >
            <div className="flex items-center gap-3 text-right">
              <span className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <MessageCircle className="w-5 h-5" />
              </span>
              <div>
                <div className="text-sm font-bold text-stone-900 group-hover:text-emerald-800 transition">
                  دردشة واتساب المباشرة / مجتمع العملاء
                </div>
                <div className="text-xs text-stone-600">
                  تواصل سريع مع فريقنا أو انضم لتحديثات وعروض البراند
                </div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-emerald-700 shrink-0" />
          </a>
        ) : (
          <div className="w-full p-4 rounded-2xl bg-stone-100 border border-stone-200 text-xs text-stone-600 text-center">
            لم يتم ضبط رقم واتساب للمتجر بعد؛ يمكنك إضافته من زر «تخصيص البيانات».
          </div>
        )}
      </div>
    </section>
  );
}