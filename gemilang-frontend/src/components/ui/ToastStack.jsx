import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function ToastStack({ toasts = [], onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === "error"
            ? AlertCircle
            : toast.type === "info"
              ? Info
              : CheckCircle2;
        const accent =
          toast.type === "error"
            ? "text-rose-600"
            : toast.type === "info"
              ? "text-indigo-600"
              : "text-emerald-600";

        return (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-white border border-slate-200/90 shadow-popover text-sm text-slate-800"
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${accent}`} />
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss?.(toast.id)}
              aria-label="Tutup notifikasi"
              className="text-slate-400 hover:text-slate-700 p-0.5 -mr-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
