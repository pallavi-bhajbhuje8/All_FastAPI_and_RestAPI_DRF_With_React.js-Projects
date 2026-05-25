import { Inbox, Zap, CheckCheck, Users, TrendingUp, Clock } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const ITEMS = [
  { key: 'total',     label: 'Total',      icon: Inbox,      color: '#6c47ff', bg: '#ede9ff', getValue: (s, u) => s?.total ?? 0 },
  { key: 'unread',    label: 'Unread',     icon: Zap,        color: '#f59e0b', bg: '#fef3c7', getValue: (s, u) => u.display },
  { key: 'read',      label: 'Read',       icon: CheckCheck, color: '#10b981', bg: '#d1fae5', getValue: (s, u) => s?.read ?? 0 },
  { key: 'connected', label: 'Live Users', icon: Users,      color: '#0ea5e9', bg: '#e0f2fe', getValue: (s, u) => s?.connected_users ?? 0 },
]

export default function StatsBar() {
  const { stats, unreadCount } = useNotificationStore()

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {ITEMS.map(({ key, label, icon: Icon, color, bg, getValue }, i) => {
        const value = getValue(stats, unreadCount)
        return (
          <div key={key} className="stat-card card-hover" style={{ animationDelay: `${i * 60}ms` }}>
            {/* Decorative corner */}
            <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full opacity-30"
              style={{ background: `radial-gradient(circle, ${color}, transparent 70%)` }} />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: bg }}>
                  <Icon size={18} style={{ color }} />
                </div>
                {key === 'unread' && unreadCount.capped && (
                  <span className="badge" style={{ background: '#fef3c7', color: '#f59e0b' }}>MAX</span>
                )}
                {key === 'connected' && (
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse" style={{ background: '#10b981' }} />
                    <span className="text-xs font-mono" style={{ color: '#8f8fa8' }}>live</span>
                  </div>
                )}
              </div>

              <div className="font-display text-3xl mb-1" style={{ color: '#1a1a24', fontFamily: 'Instrument Serif, serif', fontWeight: 400 }}>
                {value}
              </div>
              <div className="text-xs font-mono uppercase tracking-wider" style={{ color: '#8f8fa8' }}>{label}</div>

              {/* Mini progress bar */}
              {stats && stats.total > 0 && key === 'read' && (
                <div className="progress-bar mt-3">
                  <div className="progress-fill" style={{ width: `${(stats.read / stats.total) * 100}%`, background: color }} />
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}