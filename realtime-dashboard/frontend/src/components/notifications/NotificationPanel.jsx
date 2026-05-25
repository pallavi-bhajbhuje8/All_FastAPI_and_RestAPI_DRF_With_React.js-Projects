import { Bell, CheckCheck }   from 'lucide-react';
import { useNotifications }   from '../../hooks/useNotifications';
import { notifAPI }           from '../../services/api';
import NotificationItem       from './NotificationItem';
import { useState }           from 'react';
import clsx                   from 'clsx';

const FILTERS = ['all', 'unread', 'price_alert', 'chat', 'system'];

export default function NotificationPanel() {
  const { notifications, unreadCount, markRead, markAllRead } =
    useNotifications();
  const [filter, setFilter] = useState('all');

  const handleRead = async (id) => {
    markRead(id);
    try { await notifAPI.read(id); } catch {}
  };

  const handleReadAll = async () => {
    markAllRead();
    try { await notifAPI.readAll(); } catch {}
  };

  const filtered = notifications.filter(n => {
    if (filter === 'all')    return true;
    if (filter === 'unread') return !n.read_status;
    return n.notif_type === filter;
  });

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6
                      border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative p-2 rounded-xl bg-brand-500/10
                          border border-brand-500/20">
            <Bell className="w-5 h-5 text-brand-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-500
                               rounded-full text-white text-[10px] flex items-center
                               justify-center font-mono leading-none">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>
          <div>
            <h2 className="font-display font-bold text-white text-lg">
              Notifications
            </h2>
            <p className="text-slate-500 text-xs font-body">
              {unreadCount} unread · {notifications.length} total
            </p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleReadAll}
            className="btn-ghost text-xs flex items-center gap-1.5"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-1 px-4 py-3 border-b border-white/[0.04]
                      shrink-0 overflow-x-auto scrollbar-hide">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-body capitalize',
              'whitespace-nowrap transition-all',
              filter === f
                ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                : 'text-slate-500 hover:text-slate-300'
            )}
          >
            {f.replace('_', ' ')}
            {f === 'unread' && unreadCount > 0 && (
              <span className="ml-1.5 bg-brand-500 text-white text-xs
                               rounded-full px-1.5 py-0.5 font-mono">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40
                          text-slate-600">
            <Bell className="w-8 h-8 mb-3 opacity-30" />
            <p className="font-body text-sm">No notifications</p>
            <p className="font-body text-xs mt-1 text-slate-700">
              {filter !== 'all'
                ? `No ${filter.replace('_', ' ')} notifications`
                : "You're all caught up!"}
            </p>
          </div>
        ) : (
          filtered.map((n, i) => (
            <NotificationItem key={n.id || i} notif={n} onRead={handleRead} />
          ))
        )}
      </div>
    </div>
  );
}