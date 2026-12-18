import hairLogo from '../assets/img/icon/hairlogo.webp';
import skinlogo from '../assets/img/icon/skin.webp';
import waightLogo from '../assets/img/icon/waight.webp';
import SectionHeading from './ui/SectionHeading';

function BeautyTipsBlog() {
  // مصفوفة البيانات باستبدال المفتاح icon بـ image
  const articles = [
    {
      id: 1,
      category: 'العناية بالبشرة',
      image: skinlogo,
      date: 'منذ يومين',
      readTime: '3 دقائق قراءة',
      title: 'الروتين المثالي للعناية بالبشرة المختلطة في أيام الصيف الحارة',
      description: 'تعرفي على الخطوات البسيطة والمنتجات الأساسية للحفاظ على ترطيب ونقاء بشرتك وحمايتها من العوامل الخارجية طوال اليوم...',
      link: '#'
    },
    {
      id: 2,
      category: 'العناية بالشعر',
      image: hairLogo,
      date: 'منذ 4 أيام',
      readTime: '4 دقائق قراءة',
      title: 'أفضل الزيوت الطبيعية لعلاج تقصف الشعر وإعادة الحيوية إليه',
      description: 'دليلك الشامل لاستخدام زيت الأرجان وجوز الهند بالطريقة الصحيحة للحصول على شعر لامع، صحي، وخالٍ من الهيشان...',
      link: '#'
    },
    {
      id: 3,
      category: 'انزال الوزن',
      image: waightLogo,
      date: 'منذ أسبوع',
      readTime: '5 دقائق قراءة',
      title: 'كيف تحصلين على إطلالة رائعه وتخسرين وزنك بسهوله وامان؟',
      description: 'خطوات سريعة وبسيطة للحصول علي الجسم المثالي الذي ترغبين به...',
      link: '#'
    }
  ];

  return (
    <div>
      {/* القسم الأخير: دليلك الجمالي والمدونة (القسم رقم 4) */}
      <section className="section bg-gradient-to-b from-brand-500 to-brand-light">
       <div className="container-page">
        <div className="panel">
          <SectionHeading
            eyebrow="دليلك الجمالي"
            title="نصائح ومقالات للعناية بجمالك"
            subtitle="اكتشفي أحدث أسرار العناية بالبشرة، الشعر، وروتينات المكياج اليومية"
          />

          {/* شبكة المقالات */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {articles.map((article) => (
              <div 
                key={article.id} 
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md active:shadow-md border border-gray-100 transition-all duration-300 flex flex-col group"
              >
                {/* الصورة كخلفية كاملة للجزء العلوي */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                  <span className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-pink-700 text-xs font-semibold px-3 py-1 rounded-full shadow-sm z-10">
                    {article.category}
                  </span>
                  
                  <img 
                    loading="lazy"
                    decoding="async"
                    src={article.image} 
                    alt={article.title} 
                    // أضفنا group-active لتتفاعل الصورة بلطف عند اللمس بالموبايل
                    className="w-full h-full object-cover group-hover:scale-105 group-active:scale-95 transition-transform duration-300"
                  />
                </div>

                {/* محتوى المقال */}
                <div className="p-4 md:p-6 flex flex-col flex-grow">
                  <div className="text-caption mb-2 flex gap-2 items-center">
                    <span>{article.date}</span>
                    <span>•</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h3 className="text-card-title group-hover:text-pink-600 group-active:text-pink-600 transition-colors line-clamp-2 mb-2">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed mb-4 line-clamp-3">
                    {article.description}
                  </p>
                  <div className="mt-auto pt-4 ">
                    <a 
                      href={article.link} 
                      // أضفنا active لتغيير لون النص عند الضغط على اللينك
                      className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 active:text-pink-800 font-semibold text-sm transition-colors group"
                    >
                      <span>اقرأ المقال كاملاً</span>
                      <span aria-hidden="true" className="group-hover:-translate-x-1 group-active:-translate-x-1 transition-transform">←</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
       </div>
      </section>
    </div>
  );
}

export default BeautyTipsBlog;