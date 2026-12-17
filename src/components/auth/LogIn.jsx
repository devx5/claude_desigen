import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      email: formData.email.trim().toLowerCase().slice(0, 120),
      password: formData.password,
    };
    // هنا هيتم ربط الـ API الخاص بـ Laravel لاحقاً دون طباعة كلمة المرور في الـ Console
    void payload;
  };

  return (
    <div className="flex items-center justify-center bg-gradient-to-b from-brand-light to-brand-500 px-4 py-12" dir="rtl">
      <div className="max-w-md w-full bg-white/70 p-8 rounded-2xl shadow-xl border border-gray-100">
        {/* رأس الصفحة والشعار */}
        <div className="text-center pb-6">
          <h2 className="mt-4 text-3xl font-extrabold text-gray-900">
            مرحباً بك مجدداً!
          </h2>
          <p className="text-sm text-gray-500">
            سجل دخولك للمتابعة إلى حسابك واستكشاف العروض
          </p>
        </div>

        {/* نموذج تسجيل الدخول */}
        <form onSubmit={handleSubmit}>
          <div>
            {/* حقل البريد الإلكتروني */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="block text-sm font-medium text-gray-700" style={{ marginBottom: '0.5rem' }}>
                البريد الإلكتروني
              </label>
              <input
                type="email"
                name="email"
                maxLength={120}
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-accent-600 focus:border-transparent outline-none transition text-right"
                placeholder="name@example.com"
              />
            </div>

            {/* حقل كلمة المرور */}
            <div style={{ marginBottom: '1rem' }}>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700" style={{ marginBottom: '0.5rem' }}>
                  كلمة المرور
                </label>
              </div>
              <input
                type="password"
                name="password"
                maxLength={128}
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-accent-600 focus:border-transparent outline-none transition text-right"
                placeholder="••••••••"
              />
              <Link to="/forgot-password" className="text-xs text-gray-600 hover:underline" style={{ marginBottom: '0.5rem' }}>
                نسيت كلمة المرور؟
              </Link>
            </div>
          </div>

          {/* زر تسجيل الدخول */}
          <div style={{ marginTop: '1.5rem' }}>
            <button
              type="submit"
              className="w-full py-3 px-4 bg-accent-500 hover:bg-accent-600 active:bg-accent-600 text-white font-semibold rounded-lg shadow-md transition duration-200 focus:outline-none focus:ring-2 focus:ring-accent-500 focus:ring-offset-2 cursor-pointer"
            >
              تسجيل الدخول
            </button>
          </div>

          {/* رابط الانتقال لصفحة التسجيل */}
          <div className="text-center" style={{ marginTop: '1.5rem' }}>
            <p className="text-sm text-gray-600">
              ليس لديك حساب حتى الآن؟{' '}
              <Link to="/register" className="text-accent-600 font-medium hover:underline animate-pulse">
                إنشاء حساب جديد
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}