import mekkah from '../../assets/img/mekkah.webp'
export default function HeroStory() {
  return (
    <section className="py-16 bg-gradient-to-b from-brand-light to-brand-500 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* النص والقصة */}
          <div className="text-right space-y-6">
            <span className="inline-block px-4 py-1.5 rounded-full bg-accent-100 text-accent-700 text-sm font-bold">
              قصتنا وبدايتنا 
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-800 leading-tight">
              نؤمن أن الجمال الحقيقي يبدأ من العناية الصحيحة
            </h1>
            <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
              بدأت رحلتنا من شغف بسيط: تقديم منتجات عناية بالبشرة والشعر تكون أصلية 100% وآمنة تماماً. لاحظنا انتشار المنتجات المقلدة والمكونات الضارة، فقررنا إنشاء منصة موثوقة تجمع أفضل العلامات التجارية العالمية والمحلية في مكان واحد.
            </p>
            <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
              اليوم، نفخر بتقديم استشارات مخصصة ومنتجات مختارة بعناية فائقة على يد خبراء لمساعدتكِ في الوصول للروتين المثالي لبشرتك.
            </p>
          </div>

          {/* الصورة أو البانر التوضيحي */}
          <div className="relative">
            <div className="aspect-4/3 rounded-3xl bg-gradient-to-tr from-accent-200 via-accent-100 to-amber-100 flex items-center justify-center text-6xl shadow-xl  ">
             <img loading="lazy" decoding="async" className='w-full h-full' src={mekkah} alt="" />
            </div>
            <div className="animate-bounce absolute -bottom-6 -right-6 bg-white/90 p-6 rounded-2xl shadow-lg  sm:block">
              <p className="text-2xl font-black text-accent-600">100%</p>
              <p className="text-xs text-gray-500 font-bold">منتجات أصلية ومضمونة</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}