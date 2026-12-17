import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import lcar from '../assets/img/best_seler_img/lcar.webp'
import creem from '../assets/img/best_seler_img/creem.webp'
import frute from '../assets/img/best_seler_img/frute.webp'

function OffersSection() {
  // تحديد موعد انتهاء العرض (في المستقبل سيأتي هذا التاريخ من قاعدة البيانات لكل منتج، مثلاً: product.endDate)
  // هنا كمثال جعلناه ينتهي بعد 7 أيام من وقت إضافته أو تشغيله
  const [targetDate] = useState(() => {
    // يمكنك استبدال هذا التاريخ لاحقاً بالتاريخ القادم من الداتا بيز مباشرة
    const futureDate = new Date();
    futureDate.setDate(futureDate.setDate + 7); // عرض لمدة 7 أيام مثلاً
    return new Date('2026-11-05T23:59:59').getTime(); // مثال لتاريخ ثابت ومحدد لانتهاء العرض
  });

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({ days, hours, minutes, seconds });
      } else {
        // إذا انتهى الوقت
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    // تشغيل الحساب فوراً عند فتح الصفحة
    calculateTimeLeft();

    // تحديث العداد كل ثانية بناءً على الوقت الحقيقي للساعة
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  // مصفوفة عروض اليوم المميزة
  const deals = [
    {
      id: 1,
      category: 'العناية بالبشرة',
      title: 'مجموعة النضارة الفائقة وسيروم الهيالورونيك',
      image: lcar,
      alt: 'عرض سيروم',
      price: '350 ج.م',
      oldPrice: '500 ج.م',
      discount: '30% خصم',
      soldCount: 'تم شراء 85%'
    },
    {
      id: 2,
      category: 'المكياج',
      title: 'باكج أحمر شفاه مات 3 ألوان مميزة',
      image: creem,
      alt: 'عرض أحمر شفاه',
      price: '290 ج.م',
      oldPrice: '420 ج.م',
      discount: '31% خصم',
      soldCount: 'تم شراء 60%'
    },
    {
      id: 3,
      category: 'العناية بالشعر',
      title: 'مجموعة الارجان المتكاملة (ماسك + سيروم)',
      image: frute,
      alt: 'عرض مجموعة الشعر',
      price: '480 ج.م',
      oldPrice: '650 ج.م',
      discount: '26% خصم',
      soldCount: 'وشك على الانتهاء🔥'
    }
  ];

  return (
    <section className="py-12  bg-gradient-to-b from-brand-500 to-brand-light " >
      <div className="container  mx-auto px-10 bg-white/30 py-10 rounded-2xl shadow-lg">
        
        {/* الهيدر: العنوان + العداد التنازلي الحقيقي + زر عرض كل العروض */}
        <div className="max-w-7xl ml-auto flex flex-col md:flex-row justify-between  mb-8 gap-4 pb-6 ">
          
          {/* رابط صفحة كل العروض */}
          <Link 
            to="/offers" 
            className="inline-flex items-center gap-2 text-accent-600 hover:text-accent-700 active:text-accent-700 font-semibold text-sm transition-colors group order-3 md:order-1"
          >
            <span className="group-hover:-translate-x-1 group-active:-translate-x-1 transition-transform ">←</span>
            <span>عرض كل العروض</span>
          </Link>



          {/* عنوان السيكشن */}
          <div className="order-1 md:order-3 text-right">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800 " style={{ marginBottom: '0.5rem', marginLeft:"auto" }}>
               ⚡ عروض وتخفيضات حصريّة
              </h2>
            </div>
            <p className="text-gray-500 text-sm">أقوى العروض لفترة محدودة جداً لا تفوتها</p>
          </div>

        </div>

        {/* شبكة كروت العروض */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {deals.map((item) => (
            <div 
              key={item.id}
              className="bg-white/40 rounded-2xl border border-accent-100 hover:border-accent-300 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group"
            >
              {/* الصورة وشارة الخصم */}
              <div className="relative bg-gray-50 h-56 overflow-hidden flex items-center justify-center">
                <span className="absolute top-3 right-3 bg-accent-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md z-10 animate-pulse">
                  {item.discount}
                </span>
                <img loading="lazy" decoding="async" 
                  src={item.image} 
                  alt={item.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* التفاصيل السريعة */}
              <div className="p-5 flex flex-col flex-grow">
                <span className="text-xs text-accent-600 font-medium mb-1">{item.category}</span>
                <h3 className="font-bold text-gray-800 text-base line-clamp-1 group-hover:text-accent-600 transition-colors">
                  {item.title}
                </h3>

                {/* مؤشر الكمية المطلوبة / الشراء */}
                <div className="mt-3 mb-2">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>حالة العرض:</span>
                    <span className="text-accent-600 font-bold">{item.soldCount}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5">
                    <div className="bg-accent-600 h-1.5 rounded-full w-3/4"></div>
                  </div>
                </div>

                {/* السعر والزر */}
                <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div>
                    <span className="text-accent-600 font-bold text-lg">{item.price}</span>
                    <span className="text-gray-400 text-xs line-through mr-2">{item.oldPrice}</span>
                  </div>

                  <button className="bg-accent-600 hover:bg-accent-700 active:bg-accent-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-300 flex items-center gap-1.5  cursor-pointer">
                    <span>احصل على العرض</span>
                    <span>🛒</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default OffersSection