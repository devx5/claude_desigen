import { PackageCheck } from 'lucide-react';

export default function TimeFrames() {
  return (
    <div className="flex items-center gap-4 bg-amber-50 border border-amber-200 p-4 rounded-2xl">
      <PackageCheck className="w-10 h-10 text-amber-600 flex-shrink-0" aria-hidden="true" />
      <div>
        <h3 className="font-bold text-gray-800 text-sm md:text-base">بعد استلام الطلب</h3>
        <p className="text-xs md:text-sm text-gray-600">
          استلام الطلب من المندوب معناه إنه وصلك سليم ومطابق، ولا يمكن إرجاعه أو استبداله بعد الاستلام.
        </p>
      </div>
    </div>
  );
}
