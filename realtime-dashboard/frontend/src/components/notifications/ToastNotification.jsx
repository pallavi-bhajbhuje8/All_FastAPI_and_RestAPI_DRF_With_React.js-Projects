import {
  Bell, AlertTriangle, CheckCircle,
  Info, X, MessageSquare, TrendingUp,
} from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';
import clsx from 'clsx';

const ICONS = {
  price_alert: TrendingUp,
  chat:        MessageSquare,
  system:      Info,
  warning:     AlertTriangle,
  success:     CheckCircle,
  info:        Info,
  error:       X,
};

const STYLES = {
  price_alert: 'border-amber-500/30 text-amber-400',
  chat:        'border-green-500/30  text-green-400',
  system:      'border-blue-500/30   text-blue-400',
  warning:     'border-red-500/30    text-red-400',
  success:     'border-green-500/30  text-green-400',
  info:        'border-blue-500/30   text-blue-400',
  error:       'border-red-500/30    text-red-400',
};

function SingleToast({ toast, onRemove }) {
  const Icon      = ICONS[toast.notif_type]  || Bell;
  const colorCls  = STYLES[toast.notif_type] || STYLES.info;

  return (
    <div
      className={clsx(
        'toast-enter relative flex items-start gap-3 p-4 rounded-2xl border',
        'shadow-2xl shadow-black/60 max-w-sm w-full overflow-hidden',
        colorCls
      )}
      style={{ background: 'rgba(13,17,23,0.95)', backdropFilter: 'blur(20px)' }}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />

      <div className="flex-1 min-w-0">
        <p className="text-white font-display font-semibold text-sm leading-snug">
          {toast.title}
        </p>
        {toast.message && (
          <p className="text-slate-400 text-xs mt-0.5 font-body leading-relaxed line-clamp-2">
            {toast.message}
          </p>
        )}
      </div>

      <button
        onClick={() => onRemove(toast.id)}
        className="text-slate-600 hover:text-slate-300 transition-colors shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Progress bar */}
      <div
        className="absolute bottom-0 left-0 h-[2px] rounded-full opacity-60"
        style={{
          background: 'currentColor',
          animation: 'shrink 4.5s linear forwards',
        }}
      />
    </div>
  );
}

export default function ToastContainer() {
  const { toasts, removeToast } = useNotifications();

  return (
    <div className="fixed top-4 right-4 z-[200] flex flex-col gap-3 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <SingleToast toast={t} onRemove={removeToast} />
        </div>
      ))}
    </div>
  );
}