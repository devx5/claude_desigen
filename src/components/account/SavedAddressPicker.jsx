import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Check } from 'lucide-react';
import { useAuth } from '../../context/authContextValue';
import { ACCOUNT_API_READY, ACCOUNT_PREVIEW, listAddresses } from '../../services/account';

/**
 * Checkout: "عناويني" chips for signed-in customers. Picking one fills the delivery fields.
 * Addresses come from the server (account), never from the browser's storage.
 * onPick(address) gets { name, phone, altPhone, governorate, city, address, landmark }.
 */
export default function SavedAddressPicker({ onPick }) {
  const { user, ready } = useAuth();
  const enabled = ready && ((user && ACCOUNT_API_READY) || (!user && ACCOUNT_PREVIEW));
  const [addresses, setAddresses] = useState([]);
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    listAddresses()
      .then((list) => {
        if (!alive || !list.length) return;
        setAddresses(list);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [enabled]);

  if (!enabled || !addresses.length) return null;

  const pick = (a) => {
    setPicked(a.id);
    onPick(a);
  };

  return (
    <div className="mb-5">
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="text-xs font-bold text-gray-700">عناويني المحفوظة</p>
        <Link to="/account/addresses" className="text-[11px] font-bold text-pink-600 hover:underline">إدارة العناوين</Link>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="اختاري عنوان محفوظ">
        {addresses.map((a) => {
          const active = picked === a.id;
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={active}
              onClick={() => pick(a)}
              className={`shrink-0 max-w-60 text-right rounded-xl border px-3 py-2 transition cursor-pointer ${
                active ? 'border-pink-500 bg-pink-50 ring-2 ring-pink-100' : 'border-gray-200 bg-gray-50 hover:border-pink-300'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                {active ? <Check className="w-3.5 h-3.5 text-pink-600" aria-hidden="true" /> : <MapPin className="w-3.5 h-3.5 text-pink-600" aria-hidden="true" />}
                {a.label}
                {a.isDefault && <span className="text-[10px] font-bold text-pink-700">· الافتراضي</span>}
              </span>
              <span className="block text-[11px] text-gray-500 truncate mt-0.5">
                {a.governorate}، {a.city} · {a.address}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
