import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, Minus, Activity, Zap, Clock, Users, Bell, Target, Award } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

function Sparkline({ data, color }) {
  if (!data || data.length < 2) return null
  const max  = Math.max(...data)
  const min  = Math.min(...data)
  const range= max - min || 1
  const w    = 80
  const h    = 30
  const pts  = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w
    const y = h - ((v - min) / range) * (h - 4) - 2
    return `${x},${y}`
  }).join(' ')

  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.7}
      />
      {/* Last point dot */}
      {(() => {
        const last  = data[data.length - 1]
        const lastX = w
        const lastY = h - ((last - min) / range) * (h - 4) - 2
        return <circle cx={lastX} cy={lastY} r="2.5" fill={color} />
      })()}
    </svg>
  )
}

function KPICard({ title, value, subtitle, icon: Icon, color, bg, trend, trendValue, sparkData, rank }) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor= trend === 'up' ? '#10b981' : trend === 'down' ? '#f43f5e' : '#8f8fa8'

  return (
    <div
      className="card-hover rounded-2xl p-5 relative overflow-hidden"
      style={{ background: 'white', border: '1.5px solid #e8e8f0' }}
    >
      {/* BG decoration */}
      <div className="absolute top-0 right-0 w-28 h-28 rounded-full opacity-10 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${color}, transparent 70%)`, transform: 'translate(30%,-30%)' }} />

      {rank && (
        <div className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-700"
          style={{ background: bg, color, fontWeight: 700 }}>
          #{rank}
        </div>
      )}

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: bg }}>
            <Icon size={18} style={{ color }} />
          </div>
          <Sparkline data={sparkData} color={color} />
        </div>

        <div className="font-display text-3xl mb-1" style={{ color: '#1a1a24', fontFamily: 'Instrument Serif, serif', fontWeight: 400 }}>
          {value}
        </div>
        <div className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: '#8f8fa8' }}>
          {title}
        </div>

        <div className="flex items-center gap-1.5">
          <TrendIcon size={11} style={{ color: trendColor }} />
          <span className="text-xs font-mono" style={{ color: trendColor, fontWeight: 600 }}>{trendValue}</span>
          <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>vs last period</span>
        </div>

        {subtitle && (
          <div className="mt-2 text-xs" style={{ color: '#8f8fa8' }}>{subtitle}</div>
        )}
      </div>
    </div>
  )
}

// Generate mock sparkline data
function genSpark(base, variance = 0.3, points = 10) {
  return Array.from({ length: points }, (_, i) =>
    Math.max(0, Math.round(base + (Math.random() - 0.5) * base * variance + i * 0.5))
  )
}

export default function KPIWidgets() {
  const { stats, notifications, unreadCount, wsConnected } = useNotificationStore()
  const [sparkData] = useState({
    total:       genSpark(stats?.total || 50),
    unread:      genSpark(unreadCount.count || 10),
    readRate:    genSpark(75, 0.1),
    avgResponse: genSpark(3.2, 0.4),
    criticals:   genSpark(2, 0.8),
    users:       genSpark(stats?.connected_users || 1, 0.5),
  })

  const total     = stats?.total      || 0
  const unread    = unreadCount.count || 0
  const readRate  = total > 0 ? Math.round((((stats?.read || 0) / total) * 100)) : 0
  const criticals = notifications.filter((n) => n.priority === 'critical').length
  const sources   = [...new Set(notifications.map((n) => n.source))].length

  const KPIS = [
    {
      title:      'Total Notifications',
      value:      total.toLocaleString(),
      subtitle:   `${sources} unique sources`,
      icon:       Bell,
      color:      '#6c47ff',
      bg:         '#ede9ff',
      trend:      'up',
      trendValue: '+12%',
      sparkData:  sparkData.total,
      rank:       null,
    },
    {
      title:      'Unread Count',
      value:      unreadCount.display,
      subtitle:   unreadCount.capped ? 'Capped at 40+' : `${unread} unread`,
      icon:       Zap,
      color:      '#f59e0b',
      bg:         '#fef3c7',
      trend:      unread > 5 ? 'up' : 'down',
      trendValue: unread > 5 ? '+8%' : '-5%',
      sparkData:  sparkData.unread,
      rank:       null,
    },
    {
      title:      'Read Rate',
      value:      `${readRate}%`,
      subtitle:   `${stats?.read || 0} of ${total} read`,
      icon:       Target,
      color:      '#10b981',
      bg:         '#d1fae5',
      trend:      readRate > 70 ? 'up' : 'down',
      trendValue: readRate > 70 ? '+3%' : '-2%',
      sparkData:  sparkData.readRate,
      rank:       readRate > 90 ? 1 : readRate > 70 ? 2 : 3,
    },
    {
      title:      'Critical Alerts',
      value:      criticals,
      subtitle:   `Requires immediate action`,
      icon:       Activity,
      color:      '#f43f5e',
      bg:         '#ffe4e6',
      trend:      criticals > 0 ? 'up' : 'down',
      trendValue: criticals > 0 ? `+${criticals}` : 'None',
      sparkData:  sparkData.criticals,
      rank:       null,
    },
    {
      title:      'Live Connections',
      value:      wsConnected ? stats?.connected_users || 1 : 0,
      subtitle:   wsConnected ? 'WebSocket active' : 'Disconnected',
      icon:       Users,
      color:      '#0ea5e9',
      bg:         '#e0f2fe',
      trend:      wsConnected ? 'up' : 'down',
      trendValue: wsConnected ? 'Online' : 'Offline',
      sparkData:  sparkData.users,
      rank:       null,
    },
    {
      title:      'Avg Response',
      value:      '3.2ms',
      subtitle:   'WebSocket latency',
      icon:       Clock,
      color:      '#8b5cf6',
      bg:         '#ede9ff',
      trend:      'up',
      trendValue: '-0.4ms',
      sparkData:  sparkData.avgResponse,
      rank:       null,
    },
  ]

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="font-body text-base" style={{ color: '#1a1a24', fontWeight: 700 }}>KPI Dashboard</h3>
          <p className="text-xs font-mono mt-0.5" style={{ color: '#8f8fa8' }}>Key performance indicators with trend analysis</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-mono" style={{ color: '#8f8fa8' }}>
          <Award size={12} style={{ color: '#f59e0b' }} />
          Live metrics
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {KPIS.map((kpi) => (
          <KPICard key={kpi.title} {...kpi} />
        ))}
      </div>
    </div>
  )
}