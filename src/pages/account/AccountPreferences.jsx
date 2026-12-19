import { useEffect, useState } from 'react';
import { useAccount } from './accountContext';
import { SectionHeader, Panel, Toggle, Skeleton } from '../../components/account/AccountUi';
import { FormAlert } from '../../components/auth/AuthFields';
import { getErrorMessage } from '../../lib/api';
import { getPreferences, updatePreferences } from '../../services/account';

export default function AccountPreferences() {
  const { account } = useAccount();
  const [prefs, setPrefs] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    let alive = true;
    getPreferences()
      .then((p) => alive && setPrefs(p))
      .catch((err) => {
        if (!alive) return;
        setPrefs({ offersWhatsapp: false, offersEmail: false });
        setMessage({ type: 'error', text: getErrorMessage(err, 'مقدرناش نجيب اختياراتك') });
      });
    return () => {
      alive = false;
    };
  }, []);

  // Saved right away, like store apps; on failure the switch goes back
  const change = (field) => async (value) => {
    const before = prefs;
    const next = { ...prefs, [field]: value };
    setPrefs(next);
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      setPrefs(await updatePreferences(next));
      setMessage({ type: 'success', text: 'اتحفظ اختيارك.' });
    } catch (err) {
      setPrefs(before);
      setMessage({ type: 'error', text: getErrorMessage(err, 'مقدرناش نحفظ، حاولي تاني') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader title="الإشعارات" description="اختاري إيه اللي يوصلك مننا." />
      <FormAlert type={message.type || 'error'}>{message.text}</FormAlert>

      {prefs === null ? (
        <Skeleton rows={2} />
      ) : (
        <>
          <Panel title="العروض والخصومات" titleId="offers-prefs">
            <Toggle
              label="على واتساب"
              hint={account.phone ? 'أول ما ينزل عرض أو خصم جديد.' : 'ضيفي رقم موبايلك من «بياناتي» الأول.'}
              checked={prefs.offersWhatsapp}
              disabled={saving || !account.phone}
              onChange={change('offersWhatsapp')}
            />
            <Toggle
              label="على الإيميل"
              hint={account.email ? 'العروض ونصايح العناية، مرة أو مرتين في الشهر.' : 'ضيفي إيميلك من «بياناتي» الأول.'}
              checked={prefs.offersEmail}
              disabled={saving || !account.email}
              onChange={change('offersEmail')}
            />
          </Panel>

          <Panel title="تحديثات الطلبات" titleId="orders-prefs">
            <Toggle
              label="حالة الطلب والتوصيل"
              hint="بتوصلك دايمًا لأنها جزء من خدمة الطلب: تأكيد الطلب، الشحن، ووصول المندوب."
              checked
              disabled
            />
          </Panel>
        </>
      )}
    </div>
  );
}
