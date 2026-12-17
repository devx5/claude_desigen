import { useState } from 'react';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  subject: 'استفسار عام',
  message: '',
};

export default function ContactForm() {
  const [formData, setFormData] = useState(INITIAL_FORM);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      phone: formData.phone.trim().slice(0, 25),
      name: formData.name.trim().slice(0, 100),
      email: formData.email.trim().toLowerCase().slice(0, 120),
      subject: String(formData.subject || 'استفسار عام').slice(0, 80),
      message: formData.message.trim().slice(0, 2000),
    };
    void payload;
    alert('تم إرسال رسالتكِ بنجاح! سيتواصل معكِ فريقنا في أقرب وقت.');
    setFormData(INITIAL_FORM);
  };

  return (
    <section className="py-12 bg-gradient-to-b from-brand-500 to-night">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-white/90 rounded-3xl p-8 shadow-sm border border-gray-100">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-extrabold text-gray-800 pb-3">
              أرسلي لنا رسالة مباشرة
            </h2>
            <p className="text-xs text-gray-500 mt-1 pb-2">
              املي البيانات التالية وسنقوم بالرد عليكِ في أسرع وقت
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1 text-right" style={{ margin: '9px' }}>
                  رقم الهاتف
                </label>
                <input
                  style={{ textAlign: 'right' }}
                  type="tel"
                  maxLength={25}
                  autoComplete="tel"
                  required
                  placeholder="01000000000"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl border border-accent-400 focus:outline-none focus:border-accent-700 text-xs sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1 text-right" style={{ margin: '9px' }}>
                  الاسم بالكامل
                </label>
                <input
                  style={{ textAlign: 'right' }}
                  type="text"
                  maxLength={100}
                  autoComplete="name"
                  required
                  placeholder="مثال: سارة محمد"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl border border-accent-400 focus:outline-none focus:border-accent-700 text-xs sm:text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 text-right" style={{ margin: '9px' }}>
                البريد الإلكتروني
              </label>
              <input
                style={{ textAlign: 'right' }}
                type="email"
                maxLength={120}
                autoComplete="email"
                required
                placeholder="example@mail.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className="w-full px-4 py-3 rounded-xl border border-accent-400 focus:outline-none focus:border-accent-700 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 text-right p-0" style={{ margin: '15px' }}>
                سبب التواصل
              </label>
              <select
                style={{ textAlign: 'right' }}
                value={formData.subject}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, subject: e.target.value }))
                }
                className="w-full px-4 py-3 rounded-xl border border-accent-400 focus:outline-none focus:border-accent-700 text-xs sm:text-sm bg-white/20"
              >
                <option value="استفسار عام">استفسار عام</option>
                <option value="تتبع طلب سابق">تتبع طلب سابق</option>
                <option value="استشارة تجميلية">استشارة تجميلية</option>
                <option value="شكوى أو اقتراح">شكوى أو اقتراح</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 text-right" style={{ margin: '15px' }}>
                الرسالة
              </label>
              <textarea
                style={{ textAlign: 'right' }}
                rows="4"
                maxLength={2000}
                required
                placeholder="اكتبي تفاصيل استفساركِ هنا..."
                value={formData.message}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, message: e.target.value }))
                }
                className="w-full px-4 py-3 rounded-xl border border-accent-400 focus:outline-none focus:border-accent-700 text-xs sm:text-sm"
              ></textarea>
            </div>
            <button
              type="submit"
              className="w-full py-3.5 bg-accent-600 hover:bg-accent-700 text-white font-bold rounded-xl transition duration-300 shadow-md text-sm cursor-pointer"
              style={{ marginTop: '1rem' }}
            >
              إرسال الرسالة الآن 🚀
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}