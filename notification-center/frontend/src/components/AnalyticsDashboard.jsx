import { TrendingUp, TrendingDown, Activity, Zap, Clock, BarChart2 } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

function MiniBar({ value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0
  return (
    <div className="progress-bar flex-1">
      <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  )
}

function StatBox({ label, value, change, color, icon: Icon }) {
  const positive = change >= 0
  return (
    <div className="stat-card card-hover">
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-8"
        style={{ background: `radial-gradient(circle, ${color}40, transparent 70%)`, transform: 'translate(30%,-30%)' }}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
            <Icon size={16} style={{ color }} />
          </div>
          {change !== undefined && (
            <div className="flex items-center gap-1 text-xs font-mono" style={{ color: positive ? '#10b981' : '#f43f5e' }}>
              {positive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {Math.abs(change)}%
            </div>
          )}
        </div>
        <div className="font-display text-3xl font-800 mb-1" style={{ color: '#1a1a24', fontFamily: 'Instrument Serif, serif' }}>{value}</div>
        <div className="text-xs font-mono uppercase tracking-wider" style={{ color: '#8f8fa8' }}>{label}</div>
      </div>
    </div>
  )
}

export default function AnalyticsDashboard() {
  const { stats, notifications, unreadCount } = useNotificationStore()
  if (!stats) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-12 h-12 rounded-2xl mx-auto mb-3 animate-shimmer" />
        <p className="text-sm text-ink-400">Loading analytics...</p>
      </div>
    </div>
  )

  const typeColors = { success: '#10b981', error: '#f43f5e', info: '#0ea5e9', warning: '#f59e0b' }
  const priorityColors = { low: '#b4b4c8', medium: '#0ea5e9', high: '#f59e0b', critical: '#f43f5e' }
  const typeMax = Math.max(...Object.values(stats.by_type || {}), 1)
  const prioMax = Math.max(...Object.values(stats.by_priority || {}), 1)

  // Last 7 days mock distribution
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const dailyCounts = notifications.reduce((acc, n) => {
    const d = new Date(n.created_at).getDay()
    acc[d] = (acc[d] || 0) + 1
    return acc
  }, {})
  const maxDay = Math.max(...Object.values(dailyCounts), 1)

  return (
    <div className="space-y-5 animate-fade-up">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBox label="Total" value={stats.total} color="#6c47ff" icon={BarChart2} change={12} />
        <StatBox label="Unread" value={unreadCount.display} color="#f59e0b" icon={Zap} change={-5} />
        <StatBox label="Read Rate" value={stats.total > 0 ? `${Math.round((stats.read/stats.total)*100)}%` : '0%'} color="#10b981" icon={Activity} change={8} />
        <StatBox label="Live Users" value={stats.connected_users} color="#0ea5e9" icon={Clock} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* By type */}
        <div className="card p-5 col-span-1">
          <h3 className="font-body font-700 text-sm mb-4" style={{ color: '#1a1a24', fontWeight: 700 }}>By Type</h3>
          <div className="space-y-3">
            {Object.entries(stats.by_type || {}).map(([type, count]) => (
              <div key={type} className="flex items-center gap-3">
                <span className="w-20 text-xs font-mono capitalize" style={{ color: typeColors[type] || '#6c47ff' }}>{type}</span>
                <MiniBar value={count} max={typeMax} color={typeColors[type] || '#6c47ff'} />
                <span className="text-xs font-mono w-6 text-right" style={{ color: '#8f8fa8' }}>{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* By priority */}
        <div className="card p-5 col-span-1">
          <h3 className="font-body font-700 text-sm mb-4" style={{ color: '#1a1a24', fontWeight: 700 }}>By Priority</h3>
          <div className="space-y-3">
            {Object.entries(stats.by_priority || {}).map(([p, count]) => (
              <div key={p} className="flex items-center gap-3">
                <span className="w-20 text-xs font-mono capitalize" style={{ color: priorityColors[p] || '#6c47ff' }}>{p}</span>
                <MiniBar value={count} max={prioMax} color={priorityColors[p] || '#6c47ff'} />
                <span className="text-xs font-mono w-6 text-right" style={{ color: '#8f8fa8' }}>{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Daily activity */}
        <div className="card p-5 col-span-1">
          <h3 className="font-body font-700 text-sm mb-4" style={{ color: '#1a1a24', fontWeight: 700 }}>Daily Activity</h3>
          <div className="flex items-end gap-1.5 h-24">
            {days.map((day, i) => {
              const count = dailyCounts[i] || 0
              const pct = maxDay > 0 ? (count / maxDay) * 100 : 0
              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full rounded-t-md transition-all duration-700" style={{ height: `${Math.max(pct, 4)}%`, background: 'linear-gradient(to top, #6c47ff, #8b6fff)', minHeight: 4 }} />
                  <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>{day[0]}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Read vs Unread Donut */}
      <div className="card p-5">
        <h3 className="font-body font-700 text-sm mb-4" style={{ color: '#1a1a24', fontWeight: 700 }}>Read vs Unread Breakdown</h3>
        <div className="flex items-center gap-8">
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg width="96" height="96" viewBox="0 0 96 96">
              <circle cx="48" cy="48" r="36" fill="none" stroke="#f0f0f7" strokeWidth="12" />
              {stats.total > 0 && (
                <circle
                  cx="48" cy="48" r="36" fill="none"
                  stroke="url(#grad)" strokeWidth="12"
                  strokeDasharray={`${(stats.read / stats.total) * 226} 226`}
                  strokeLinecap="round"
                  transform="rotate(-90 48 48)"
                />
              )}
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6c47ff" />
                  <stop offset="100%" stopColor="#0ea5e9" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-lg font-800" style={{ color: '#1a1a24', fontFamily: 'Instrument Serif, serif' }}>
                {stats.total > 0 ? Math.round((stats.read / stats.total) * 100) : 0}%
              </span>
              <span className="text-xs font-mono" style={{ color: '#8f8fa8' }}>read</span>
            </div>
          </div>
          <div className="space-y-3 flex-1">
            {[
              { label: 'Read', value: stats.read, color: '#6c47ff' },
              { label: 'Unread', value: stats.unread, color: '#f59e0b' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                <span className="text-sm font-mono flex-1" style={{ color: '#4a4a60' }}>{label}</span>
                <span className="text-sm font-700 font-mono" style={{ color, fontWeight: 700 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}