import { PackageSearch, Camera, AlertTriangle, CheckCircle2 } from 'lucide-react';

// One rule for every product: returns only for a defect, found while inspecting the order
// in front of the courier, before receiving it.
export default function ProductTypesPolicy() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-4">
      {/* المعاينة عند الاستلام */}
      <div className="bg-brand-50/50 border border-brand-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="bg-brand-600 text-white p-2 rounded-xl">
            <PackageSearch className="w-6 h-6" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold text-gray-800">أولاً: المعاينة عند الاستلام</h2>
        </div>
        <p className="text-gray-700 leading-relaxed mb-4 text-sm md:text-base">
          يتم قبول الإرجاع <span className="font-bold text-brand-700">فقط في حالة وجود عيب في المنتج</span>. لذلك نرجو معاينة الطلب{' '}
          <span className="font-bold">أمام المندوب وقبل استلامه</span>، والتأكد من الأصناف والكميات وحالة المنتجات{' '}
          <span className="font-bold underline">دون فتح المنتجات</span>.
        </p>
        <div className="flex items-start gap-2 bg-white p-3 rounded-xl border border-brand-100 text-brand-800 text-sm" style={{ marginTop: '2rem' }}>
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>لو الطلب سليم، استلميه وادفعي المبلغ للمندوب أو تأكدي من تأكيد التحويل.</span>
        </div>
      </div>

      {/* لو فيه عيب */}
      <div className="bg-rose-50/50 border border-rose-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="bg-rose-500 text-white p-2 rounded-xl">
            <Camera className="w-6 h-6" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold text-gray-800">ثانياً: لو في المنتج عيب</h2>
        </div>
        <div className="space-y-2 bg-white p-4 rounded-xl border border-rose-100 text-sm">
          <p className="font-semibold text-gray-800">أثناء وجود المندوب:</p>
          <ol className="space-y-1 text-gray-600 pr-6 list-decimal">
            <li>صوّري العيب بوضوح.</li>
            <li>ابعتيلنا الصورة على واتساب مع رقم الطلب.</li>
            <li>متستلميش الطلب، واتركيه مع المندوب يرجّعه لنا.</li>
          </ol>
        </div>
        <div className="flex items-start gap-2 bg-rose-100/70 p-3 rounded-xl border border-rose-300 text-rose-800 text-sm" style={{ marginTop: '1rem' }}>
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>هنراجع الصورة ونتواصل معاكي لحل المشكلة.</span>
        </div>
      </div>
    </div>
  );
}
