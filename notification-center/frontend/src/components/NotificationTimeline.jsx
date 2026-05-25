import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns'
import { CheckCircle2, AlertCircle, Info, AlertTriangle, Pin } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const TYPE_ICONS = {
  success: { icon: CheckCircle2, color: '#10b981', bg: '#d1fae5' },
  error:   { icon: AlertCircle,  color: '#f43f5e', bg: '#ffe4e6' },
  info:    { icon: Info,         color: '#0ea5e9', bg: '#e0f2fe' },
  warning: { icon: AlertTriangle,color: '#f59e0b', bg: '#fef3c7' },
}

function dateLabel(dateStr) {
  const d = new Date(dateStr)
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'MMMM d, yyyy')
}

export default function NotificationTimeline() {
  const { notifications, pinnedIds, togglePin, markAsRead } = useNotificationStore()

  // Group by day
  const groups = notifications.reduce((acc, n) => {
    const key = dateLabel(n.created_at)
    if (!acc[key]) acc[key] = []
    acc[key].push(n)
    return acc
  }, {})

  return (
    <div className="space-y-6 animate-fade-up px-2">
      {Object.entries(groups).map(([day, items]) => (
        <div key={day}>
          {/* Day separator */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px" style={{ background: '#e8e8f0' }} />
            <span className="text-xs font-mono font-600 px-3 py-1 rounded-full" style={{ background: '#f0f0f7', color: '#6b6b85' }}>{day}</span>
            <div className="flex-1 h-px" style={{ background: '#e8e8f0' }} />
          </div>

          {/* Items */}
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-5 top-0 bottom-0 w-px" style={{ background: 'linear-gradient(to bottom, #e8e8f0, transparent)' }} />

            <div className="space-y-4">
              {items.map((n, i) => {
                const cfg = TYPE_ICONS[n.type] || TYPE_ICONS.info
                const Icon = cfg.icon
                const pinned = pinnedIds.has(n.id)
                return (
                  <div
                    key={n.id}
                    className="flex gap-4 relative"
                    style={{ animation: `fadeUp 0.35s ease ${i * 40}ms both` }}
                  >
                    {/* Timeline dot */}
                    <div className="flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center z-10" style={{ background: cfg.bg, border: `2px solid white`, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                      <Icon size={16} style={{ color: cfg.color }} />
                    </div>

                    {/* Card */}
                    <div
                      onClick={() => !n.read_status && markAsRead(n.id)}
                      className="flex-1 p-4 rounded-2xl cursor-pointer transition-all duration-200"
                      style={{
                        background: !n.read_status ? `linear-gradient(135deg, ${cfg.bg}80, white)` : 'white',
                        border: `1.5px solid ${!n.read_status ? `${cfg.color}30` : '#e8e8f0'}`,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <span className="font-body font-700 text-sm" style={{ color: '#1a1a24', fontWeight: 700 }}>{n.title}</span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {pinned && <Pin size={12} style={{ color: '#6c47ff' }} />}
                          <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>
                            {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: '#6b6b85' }}>{n.message}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="badge" style={{ background: cfg.bg, color: cfg.color }}>{n.type}</span>
                        <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>via {n.source}</span>
                        {!n.read_status && (
                          <span className="badge badge-violet ml-auto">New</span>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      ))}

      {notifications.length === 0 && (
        <div className="text-center py-16" style={{ color: '#8f8fa8' }}>
          <p className="text-sm font-mono">No timeline entries yet</p>
        </div>
      )}
    </div>
  )
}