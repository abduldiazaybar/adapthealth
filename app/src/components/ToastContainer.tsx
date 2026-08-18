import React from 'react';
import { useWarehouse } from '../context/WarehouseContext';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useWarehouse();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => {
        let Icon = Info;
        let bgClass = 'bg-slate-900 border-slate-700 text-white';
        let iconClass = 'text-blue-400';

        if (toast.type === 'success') {
          bgClass = 'bg-emerald-900/95 border-emerald-700 text-emerald-50';
          iconClass = 'text-emerald-400';
          Icon = CheckCircle2;
        } else if (toast.type === 'warning') {
          bgClass = 'bg-amber-900/95 border-amber-700 text-amber-50';
          iconClass = 'text-amber-400';
          Icon = AlertTriangle;
        } else if (toast.type === 'danger') {
          bgClass = 'bg-red-900/95 border-red-700 text-red-50';
          iconClass = 'text-red-400';
          Icon = XCircle;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-sm border flex items-start gap-3 transition-all animate-in slide-in-from-bottom-2 duration-300 ${bgClass}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconClass}`} />
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold uppercase tracking-wider">{toast.title}</h4>
              <p className="text-xs mt-0.5 opacity-90 leading-snug break-words">{toast.message}</p>
            </div>
            <button
              aria-label={`Dismiss ${toast.title}`}
              onClick={() => removeToast(toast.id)}
              className="text-white/60 hover:text-white p-1  transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
