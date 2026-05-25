import { Bell, AlertTriangle, CheckCircle, MessageSquare, Info } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import clsx from 'clsx';

const typeConfig = {
  price_alert: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  chat: { icon: MessageSquare, color: 'text-brand-400', bg: 'bg-brand-400/10' },
  system: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  warning: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-400/10' },
  info: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-400/10' },
};

export default function NotificationItem({ notif, onRead }) {
  const cfg = typeConfig[notif.notif_type] || typeConfig.info;
  const Icon = cfg.icon;

  return (
    <div
      onClick={() => !notif.read_status && onRead(notif.id)}
      className={clsx(
        'flex items-start gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer',
        notif.read_status
          ? 'bg-white/[0.02] border-white/[0.04] opacity-60'
          : 'bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.06]'
      )}
    >
      <div className={clsx('p-2 rounded-lg shrink-0', cfg.bg)}>
        <Icon className={clsx('w-4 h-4', cfg.color)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-display font-semibold text-white truncate">{notif.title}</p>
          {!notif.read_status && (
            <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0 animate-pulse" />
          )}
        </div>
        <p className="text-xs text-slate-400 font-body mt-0.5 line-clamp-2">{notif.message}</p>
        <p className="text-xs text-slate-600 mt-1.5 font-mono">{formatDate(notif.created_at)}</p>
      </div>
    </div>
  );
}