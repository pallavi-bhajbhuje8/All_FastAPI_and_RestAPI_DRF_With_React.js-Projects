import { useMemo, useState } from 'react'
import { BarChart2, TrendingUp, AlertTriangle, Zap } from 'lucide-react'
import { startOfDay, subDays } from 'date-fns'
import useNotificationStore from '../store/notificationStore'

const RANGES = [
  { label: 'Today',    days: 0  },
  { label: 'Week',     days: 7  },
  { label: 'Month',    days: 30 },
  { label: 'All',      days: -1 },
]

const TC = { success: '#10b981', error: '#f43f5e', info: '#0ea5e9', warning: '#f59e0b' }
const TB = { success: '#d1fae5', error: '#ffe4e6', info: '#e0f2fe', warning: '#fef3c7' }
const SRC_EMOJI = { system:'⚙️', user:'👤', payment:'💳', security:'🔐', deployment:'🚀', api:'🔌', scheduler:'⏰', simulator:'🧪' }

export default function NotificationDigest() {
  const { notifications } = useNotificationStore()
  const [range, setRange] = useState(7)

  const filtered = useMemo(() => {
    if (range === -1) return notifications
    const cutoff = startOfDay(subDays(new Date(), range))
    return notifications.filter((n) => new Date(n.created_at) >= cutoff)
  }, [notifications, range])

  const summary = useMemo(() => {
    const total    = filtered.length
    const unread   = filtered.filter((n) => !n.read_status).length
    const read     = total - unread
    const readRate = total > 0 ? Math.round((read / total) * 100) : 0
    const byType   = filtered.reduce((a, n) => ({ ...a, [n.type]:     (a[n.type]     || 0) + 1 }), {})
    const bySource = filtered.reduce((a, n) => ({ ...a, [n.source||'system']: (a[n.source||'system'] || 0) + 1 }), {})
    const critical = filtered.filter((n) => n.priority === 'critical' || n.priority === 'high').length
    const topSrc   = Object.entries(bySource).sort((a,b) => b[1]-a[1])[0]
    return { total, unread, read, readRate, byType, bySource, critical, topSrc }
  }, [filtered])

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header + range */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-body text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>Notification Digest</h3>
          <p className="text-xs font-mono mt-0.5" style={{ color: '#8f8fa8' }}>Summary & insights</p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: '#f0f0f7' }}>
          {RANGES.map(({ label, days }) => (
            <button
              key={label}
              onClick={() => setRange(days)}
              className="px-3 py-1 rounded-lg text-xs font-mono transition-all"
              style={{
                background: range === days ? 'white' : 'transparent',
                color:      range === days ? '#6c47ff' : '#8f8fa8',
                fontWeight: range === days ? 700 : 500,
                boxShadow:  range === days ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total',        value: summary.total,         icon: BarChart2,    color: '#6c47ff', bg: '#ede9ff' },
          { label: 'Unread',       value: summary.unread,        icon: Zap,          color: '#f59e0b', bg: '#fef3c7' },
          { label: 'Read Rate',    value: `${summary.readRate}%`,icon: TrendingUp,   color: '#10b981', bg: '#d1fae5' },
          { label: 'High Priority',value: summary.critical,      icon: AlertTriangle,color: '#f43f5e', bg: '#ffe4e6' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="rounded-2xl p-4 relative overflow-hidden" style={{ background: 'white', border: '1.5px solid #e8e8f0' }}>
            <div className="absolute top-0 right-0 w-16 h-16 rounded-full opacity-20 pointer-events-none"
              style={{ background: `radial-gradient(circle, ${color}, transparent 70%)`, transform: 'translate(30%,-30%)' }} />
            <div className="relative z-10">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: bg }}>
                <Icon size={16} style={{ color }} />
              </div>
              <div className="text-2xl mb-0.5" style={{ color: '#1a1a24', fontFamily: 'Instrument Serif, serif' }}>{value}</div>
              <div className="text-xs font-mono uppercase tracking-wider" style={{ color: '#8f8fa8' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* By type */}
        <div className="card p-5">
          <p className="text-xs font-mono uppercase tracking-wider mb-4" style={{ color: '#6c47ff', fontWeight: 700 }}>By Type</p>
          <div className="space-y-3">
            {Object.entries(summary.byType).map(([type, count]) => {
              const pct = summary.total > 0 ? (count / summary.total) * 100 : 0
              return (
                <div key={type}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm capitalize" style={{ color: '#4a4a60' }}>{type}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-700" style={{ color: TC[type], fontWeight: 700 }}>{count}</span>
                      <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>{Math.round(pct)}%</span>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: TC[type] }} />
                  </div>
                </div>
              )
            })}
            {Object.keys(summary.byType).length === 0 && (
              <p className="text-xs font-mono text-center py-4" style={{ color: '#b4b4c8' }}>No data</p>
            )}
          </div>
        </div>

        {/* By source */}
        <div className="card p-5">
          <p className="text-xs font-mono uppercase tracking-wider mb-4" style={{ color: '#6c47ff', fontWeight: 700 }}>By Source</p>
          <div className="space-y-2">
            {Object.entries(summary.bySource).sort((a,b) => b[1]-a[1]).slice(0,6).map(([src, count]) => {
              const pct = summary.total > 0 ? (count / summary.total) * 100 : 0
              return (
                <div key={src} className="flex items-center gap-3 py-1.5" style={{ borderBottom: '1px solid #f8f8fc' }}>
                  <span>{SRC_EMOJI[src] || '📌'}</span>
                  <span className="text-xs capitalize flex-1" style={{ color: '#4a4a60' }}>{src}</span>
                  <div className="w-20 progress-bar">
                    <div className="progress-fill" style={{ width: `${pct}%`, background: '#6c47ff' }} />
                  </div>
                  <span className="text-xs font-mono w-6 text-right" style={{ color: '#8f8fa8' }}>{count}</span>
                </div>
              )
            })}
          </div>
          {summary.topSrc && (
            <div className="mt-3 p-3 rounded-xl flex items-center gap-2" style={{ background: '#f4f1ff', border: '1px solid rgba(108,71,255,0.15)' }}>
              <Zap size={13} style={{ color: '#6c47ff' }} />
              <p className="text-xs" style={{ color: '#6c47ff' }}>
                <strong>{summary.topSrc[0]}</strong> is most active with <strong>{summary.topSrc[1]}</strong> notifications
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Read ring */}
      <div className="card p-5">
        <p className="text-xs font-mono uppercase tracking-wider mb-4" style={{ color: '#6c47ff', fontWeight: 700 }}>Read Progress</p>
        <div className="flex items-center gap-8">
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg width="96" height="96" viewBox="0 0 96 96">
              <circle cx="48" cy="48" r="38" fill="none" stroke="#f0f0f7" strokeWidth="10" />
              {summary.total > 0 && (
                <circle cx="48" cy="48" r="38" fill="none" stroke="url(#dg)" strokeWidth="10"
                  strokeDasharray={`${(summary.readRate / 100) * 238.76} 238.76`}
                  strokeLinecap="round" transform="rotate(-90 48 48)"
                  style={{ transition: 'stroke-dasharray 0.8s ease' }} />
              )}
              <defs>
                <linearGradient id="dg" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6c47ff" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span style={{ fontFamily: 'Instrument Serif, serif', fontSize: 20, color: '#1a1a24' }}>{summary.readRate}%</span>
              <span className="text-xs font-mono" style={{ color: '#8f8fa8' }}>read</span>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Read',   value: summary.read,   color: '#6c47ff' },
              { label: 'Unread', value: summary.unread, color: '#f59e0b' },
              { label: 'Total',  value: summary.total,  color: '#8f8fa8' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center justify-between gap-8">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="text-sm" style={{ color: '#4a4a60' }}>{label}</span>
                </div>
                <span className="font-mono text-sm font-700" style={{ color, fontWeight: 700 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}