import { CheckCircle2 } from 'lucide-react';

export default function Toast({ message }) {
  const safeMessage = String(message || '').trim().slice(0, 220);

  if (!safeMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md pointer-events-none"
    >
      <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-stone-900/95 text-white text-xs sm:text-sm font-bold shadow-xl border border-white/10">
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>{safeMessage}</span>
      </div>
    </div>
  );
}