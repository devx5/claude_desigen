import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PackageSearch, ChevronLeft } from 'lucide-react';
import Seo from '../components/Seo';
import { findOrder, listMyOrders } from '../services/orders';
import { formatDate, statusInfo } from '../lib/order';
import { formatPrice } from '../lib/format';
import { getErrorMessage } from '../lib/api';

export default function TrackOrderPage() {
  const navigate = useNavigate();
  const [number, setNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [myOrders, setMyOrders] = useState([]);

  useEffect(() => {
    listMyOrders().then(setMyOrders);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const order = await findOrder(number, phone);
      if (order) navigate(`/order/${order.number}`);
      else setError('مش لاقيين طلب بالرقم ده ورقم الموبايل ده. اتأكدي من البيانات أو كلمينا على واتساب.');
    } catch (err) {
      setError(getErrorMessage(err, 'حصلت مشكلة، حاولي تاني بعد شوية.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-b from-brand-light to-brand-500 min-h-screen py-10" dir="rtl">
      <Seo title="تتبع طلبك" description="تابعي حالة طلبك من مكه ستور برقم الطلب ورقم الموبايل." path="/track-order" />

      <div className="max-w-xl mx-auto px-4">
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm">
          <div className="w-14 h-14 bg-pink-50 text-pink-600 rounded-2xl flex items-center justify-center mb-4">
            <PackageSearch className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 mb-1">تتبع طلبك</h1>
          <p className="text-sm text-gray-500 mb-6">اكتبي رقم الطلب اللي وصلك ورقم الموبايل اللي طلبتي بيه.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="tr-number" className="block text-xs font-bold text-gray-700 mb-1.5">رقم الطلب</label>
              <input id="tr-number" required dir="ltr" maxLength={20} value={number}
                onChange={(e) => setNumber(e.target.value.toUpperCase())} placeholder="MK-261218-ABC234"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-bold tracking-wide text-left focus:outline-none focus:ring-2 focus:ring-pink-100 focus:border-pink-500" />
            </div>
            <div>
              <label htmlFor="tr-phone" className="block text-xs font-bold text-gray-700 mb-1.5">رقم الموبايل</label>
              <input id="tr-phone" required type="tel" inputMode="tel" dir="ltr" maxLength={16} value={phone}
                onChange={(e) => setPhone(e.target.value)} placeholder="01012345678"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-left focus:outline-none focus:ring-2 focus:ring-pink-100 focus:border-pink-500" />
            </div>
            {error && <p className="text-xs font-semibold text-red-500" role="alert">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full bg-pink-600 hover:bg-pink-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition shadow-md">
              {loading ? 'جاري البحث…' : 'تتبع الطلب'}
            </button>
          </form>
        </div>

        {myOrders.length > 0 && (
          <section className="bg-white rounded-2xl p-5 sm:p-6 border border-gray-200 shadow-sm mt-6">
            <h2 className="text-base font-bold text-gray-900 mb-3">طلباتك على الجهاز ده</h2>
            <ul className="divide-y divide-gray-100">
              {myOrders.map((o) => (
                <li key={o.number}>
                  <Link to={`/order/${o.number}`} className="flex items-center justify-between gap-3 py-3 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition">
                    <div>
                      <p dir="ltr" className="text-sm font-bold text-gray-900 text-right">{o.number}</p>
                      <p className="text-[11px] text-gray-500">{formatDate(o.createdAt)} · {formatPrice(o.totals.total)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold bg-pink-100 text-pink-700 px-2 py-0.5 rounded-full">{statusInfo(o.status).label}</span>
                      <ChevronLeft className="w-4 h-4 text-gray-400" aria-hidden="true" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
