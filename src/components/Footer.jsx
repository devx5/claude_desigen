import { Link } from "react-router-dom";
import { useState } from "react";
import { Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./ui/SocialIcons";
export default function SephoraFooterCustom() {
  const [selectedCountry, setSelectedCountry] = useState('sa'); // القيمة الافتراضية للسعودية مثلاً

const countries = [
  { id: 'sa', name: 'السعودية - العربية', flag: '🇸🇦' },
  { id: 'ae', name: 'الإمارات - العربية', flag: '🇦🇪' },
  { id: 'global', name: 'Global - English', flag: '🌐' }
];
  return (
    <footer dir="rtl" className="bg-night text-slate-300 font-sans pt-6 pb-8 border-t border-slate-800/60 text-right" >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" >
        
        {/* زر العودة للأعلى Back to Top */}
        <div className="flex justify-center pb-6">
         <Link to={`/rate`} >اعطي انطباعك عن الموقع</Link>
        </div>

        {/* الشريط العلوي الخمس عناصر (Top Features Bar) */}
        <div className=" grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 py-6 border-t border-b border-slate-800/80 text-xs ">
       

          {/* 2. محادثة خدمة العملاء */}
          <button type="button" className="flex items-center gap-3 group text-center hover:text-accent-600 active:text-accent-600 transition-colors w-full cursor-pointer">
         
            <span className="font-bold text-white  group-hover:text-accent-600 group-active:text-accent-600 ">
              محادثة خدمة العملاء
            </span>
          </button>

         

          {/* 4. الرسائل النصية */}
          <a href="#" className="flex items-center gap-3 group hover:text-accent-600 active:text-accent-600 transition-colors">

            <div>
              <strong className="block text-white group-hover:text-accent-600 group-active:text-accent-600">رسائل مكه</strong>
              <span className="text-slate-400 text-[11px]">اشتركي الآن</span>
            </div>
          </a>

     
        </div>

        {/* القسم الأوسط (شبكة الأقسام + النشرة البريدية والنص الكبير) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-10 border-b border-slate-800/80">
          
          {/* جهة اليمين: الأقسام الـ 4 (تاخذ 7 أعمدة) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 text-xs">
            
            {/* عن مكه */}
            <div style={{ lineHeight: '2' }}>
              <h3 className="text-white font-bold text-sm border-r-2 border-accent-600 pr-2">عن مكه</h3>
              <ul className="space-y-2 text-slate-300">
                <li><Link to="/about" className="hover:text-accent-600 active:text-accent-600 transition-colors">عن الشركة</Link></li>
                <li><Link to="/news" className="hover:text-accent-600 active:text-accent-600 transition-colors">الأخبار</Link></li>
                <li><Link to="/jobs" className="hover:text-accent-600 active:text-accent-600 transition-colors">الوظائف</Link></li>
                <li><Link to="/values" className="hover:text-accent-600 active:text-accent-600 transition-colors">قيم مكه</Link></li>
                <li><Link to="/transparency" className="hover:text-accent-600 active:text-accent-600 transition-colors">شفافية التوريد</Link></li>
                <li><Link to="/affiliation" className="hover:text-accent-600 active:text-accent-600 transition-colors">التسويق بالعمولة</Link></li>
                <li><Link to="/events" className="hover:text-accent-600 active:text-accent-600 transition-colors">الفعاليات</Link></li>


                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">الإبلاغ عن ثغرة</a></li>
              </ul>
            </div>

            {/* مكه الخاص بي */}
            <div style={{ lineHeight: '2' }}>
              <h3 className="text-white font-bold text-sm border-r-2 border-accent-600 pr-2">مكه بي</h3>
              <ul className="space-y-2 text-slate-300">
                <li><Link to="/track-order" className="hover:text-accent-600 active:text-accent-600 transition-colors">حالة الطلب</Link></li>
                <li><Link to="/track-order" className="hover:text-accent-600 active:text-accent-600 transition-colors">سجل المشتريات</Link></li>
                <li><Link to="/wishlist" className="hover:text-accent-600 active:text-accent-600 transition-colors">المفضلة</Link></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">إعدادات الحساب</a></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">خدمات التجميل</a></li>
             
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">العروض المميزة</a></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">سوق المكافآت</a></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">المفضلات</a></li>
             
              </ul>
            </div>

            {/* المساعدة */}
            <div style={{ lineHeight: '2' }}>
              <h3 className="text-white font-bold text-sm border-r-2 border-accent-600 pr-2">المساعدة</h3>
              <ul className="space-y-2 text-slate-300">
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">خدمة العملاء</a></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">الإرجاع والاستبدال</a></li>

                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">الشحن</a></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">الفواتير والدفع</a></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">الشحن الدولي</a></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">دليل الشراء</a></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">الأسئلة الشائعة</a></li>
        
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">مواقع الفروع</a></li>

                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">سهولة الاستخدام</a></li>
                <li><a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">عناية المراهقين</a></li>
              </ul>
            </div>

            {/* المنطقة واللغة */}
           <div>
  <h3 className="text-white font-bold text-sm border-r-2 border-accent-600 pr-2 ">المنطقة واللغة</h3>
  <div className="space-y-2 pt-2 " >
    {countries.map((country) => {
      const isSelected = selectedCountry === country.id;
      return (
        <button
          key={country.id}
          type="button"
          onClick={() => setSelectedCountry(country.id)}
          className={`w-full flex items-center cursor-pointer justify-between text-xs py-1.5 px-2.5 rounded transition-all ${
            isSelected
              ? 'bg-night-soft border border-accent-600 text-white'
              : 'bg-night-soft border border-slate-700/60 text-slate-300 hover:text-white active:text-white'
          }`}
        >
          <span className="flex items-center gap-1.5 ">
            <span>{country.flag}</span>
            <span>{country.name}</span>
          </span>
          {isSelected && <span className="text-accent-600">✓</span>}
        </button>
      );
    })}
  </div>
</div>

          </div>

          {/* جهة اليسار: العنوان الكبير والنشرة البريدية (تاخذ 5 أعمدة مثل الصورة بالضبط)[cite: 2] */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8 pt-4 lg:pt-0 lg:pr-8">
            {/* العنوان الكافي الكلاسيكي */}
            <h2 className="text-3xl sm:text-4xl text-white leading-tight">
            عشان احنا هدفنا نكسب ثقتكم ونقدملك حل حقيقي بنختار المنتجات الاصليه المضمونه وكل ده بيتم تحت اشراف نخبه من دكاتره التجميل والمتخصصين<br />
              <span className="text-accent-600 font-bold animate-pulse">انضمي الينا الان</span>
            </h2>

            {/* صندوق الاشتراك البريدي السريع */}
            <div className="space-y-2 pt-4">
  <button
    type="button"
    onClick={() => {
      // حط المسار هنا لاحقاً، مثلاً: navigate('/register') أو window.location.href = '/register'
    }}
    className="w-full bg-accent-600 hover:bg-accent-700 active:bg-[#a81557] text-white text-xs font-bold py-2.5 px-6 rounded transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-md shadow-accent-600/20 flex items-center justify-center gap-2 group cursor-pointer "
  >
    <span>انضمي إلينا الآن</span>
    {/* أنيميشن بسيط لسهم يتحرك حركة خفيفة جهة اليسار عند الهوفر */}
    <span className="transition-transform duration-300 transform group-hover:-translate-x-1">
      ←
    </span>
  </button>
</div>
          </div>

        </div>

        {/* الجزء السفلي (الحقوق على اليمين وأيقونات التواصل على اليسار مثل الصورة[cite: 2]) */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-6 text-xs text-slate-400">
          
          {/* الحقوق والروابط القانونية (اليمين) */}
          <div className="text-center md:text-right ">
            <p className="p-2">© 2026 جميع الحقوق محفوظة لشركة مكه.</p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-slate-300">
              <a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors p-2">سياسة الخصوصية</a>
              <a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">شروط الاستخدام</a>
              <a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">إمكانية الوصول</a>
              <a href="#" className="hover:text-accent-600 active:text-accent-600 transition-colors">خريطة الموقع</a>
              <button type="button" className="inline-flex items-center gap-1 hover:text-accent-600 active:text-accent-600 transition-colors cursor-pointer">
                <span>خيارات الخصوصية</span>
                <span className="text-accent-600">✓</span>
              </button>
            </div>
            <a href="tel:+201062773439" dir="ltr" className="text-slate-400 hover:text-accent-600 active:text-accent-600 transition-colors mr-2">+20 106 277 3439</a>
          </div>

          {/* أيقونات التواصل الاجتماعي  */}
          <div className="flex items-center gap-3 text-lg">
            <a href="tel:+201062773439" aria-label="اتصل بنا" className="w-8 h-8 rounded-full bg-night-soft hover:bg-accent-600 active:bg-accent-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700/50">
               <Phone className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
            </a>
            <a href="https://wa.me/201062773439" target="_blank" rel="noopener noreferrer" aria-label="واتساب" className="w-8 h-8 rounded-full bg-night-soft hover:bg-accent-600 active:bg-accent-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700/50">
             <WhatsAppIcon className="text-[#25D366]" />

            </a>
            <a href="#" aria-label="تيك توك" className="w-8 h-8 rounded-full bg-night-soft hover:bg-accent-600 active:bg-accent-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700/50">
              <TikTokIcon className="text-[#99ffff]" />
            </a>
            <a href="https://www.instagram.com/mekka_cosmetics?psln=MXRrZ2lxbWZlbnhzNw%3D%3D&utm_source=qr" target="_blank" rel="noopener noreferrer" aria-label="إنستجرام" className="w-8 h-8 rounded-full bg-night-soft hover:bg-accent-600 active:bg-accent-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700/50">
              <InstagramIcon className="text-[#E4405F]" />
            </a>
            <a href="https://www.facebook.com/profile.php?id=61594241914299" target="_blank" rel="noopener noreferrer" aria-label="فيسبوك" className="w-8 h-8 rounded-full bg-night-soft hover:bg-accent-600 active:bg-accent-600 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700/50">
              <FacebookIcon className="text-[#1877F2]" />
            </a>
          
          </div>

        </div>

      </div>
      <p className="text-slate-400 text-center " style={{ marginTop: "20px" }}>developed by mohamed othman</p>
    </footer>
  );
}