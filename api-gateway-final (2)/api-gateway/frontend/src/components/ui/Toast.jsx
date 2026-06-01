import { useToastStore } from '../../store/toast';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const icons = {
  success: <CheckCircle className="w-4 h-4 text-green-400" />,
  error: <XCircle className="w-4 h-4 text-red-400" />,
  warning: <AlertTriangle className="w-4 h-4 text-yellow-400" />,
  info: <Info className="w-4 h-4 text-blue-400" />,
};

const colors = {
  success: 'border-green-500/30 bg-green-950/60',
  error: 'border-red-500/30 bg-red-950/60',
  warning: 'border-yellow-500/30 bg-yellow-950/60',
  info: 'border-blue-500/30 bg-blue-950/60',
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore();
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 min-w-72">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-enter flex items-center gap-3 px-4 py-3 rounded-lg border glass ${colors[t.type]} backdrop-blur`}>
          {icons[t.type]}
          <span className="text-sm text-slate-200 flex-1">{t.message}</span>
          <button onClick={() => removeToast(t.id)} className="text-slate-400 hover:text-white">
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
