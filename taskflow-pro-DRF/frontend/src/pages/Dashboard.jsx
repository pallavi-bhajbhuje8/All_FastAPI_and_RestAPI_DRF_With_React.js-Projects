import React, { useEffect, useCallback } from 'react'
import { format } from 'date-fns'
import { useAuth } from '../context/AuthContext'
import { useTasks } from '../context/TaskContext'
import { useWebSocket } from '../hooks/useWebSocket'
import { StatusBadge, PriorityBadge } from '../components/ui/Badge'
import DynamicIcon from '../components/ui/DynamicIcon'
import ProgressRing from '../components/ui/ProgressRing'
import { SkeletonCard } from '../components/ui/Loader'

const STAT_CARDS = [
  { key: 'total', label: 'Total Tasks', icon: 'ListTodo', color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)', trend: '+12%', trendUp: true },
  { key: 'in_progress', label: 'In Progress', icon: 'Activity', color: '#22D3EE', bg: 'rgba(34,211,238,0.1)', trend: '+5%', trendUp: true },
  { key: 'completed', label: 'Completed', icon: 'CheckCircle2', color: '#34D399', bg: 'rgba(52,211,153,0.1)', trend: '+23%', trendUp: true },
  { key: 'overdue', label: 'Overdue', icon: 'AlertTriangle', color: '#FB7185', bg: 'rgba(251,113,133,0.1)', trend: '-8%', trendUp: false },
]

export default function Dashboard() {
  const { user, stats, fetchStats } = useAuth()
  const { tasks, loading, fetchTasks, categories } = useTasks()

  useWebSocket(useCallback((data) => {
    if (['task_created', 'task_updated', 'task_deleted', 'status_updated'].includes(data.event)) {
      fetchStats()
      fetchTasks()
    }
  }, [fetchStats, fetchTasks]))

  useEffect(() => {
    fetchStats()
    fetchTasks({ ordering: '-created_at' })
  }, [])

  const recentTasks = tasks.slice(0, 6)

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">

      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl p-6"
        style={{
          background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(34,211,238,0.06) 50%, rgba(10,10,15,0) 100%)',
          border: '1px solid rgba(139,92,246,0.18)',
        }}>
        {/* Decorative background */}
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.12), transparent 70%)' }} />
        <div className="absolute -bottom-8 left-1/3 w-48 h-48 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.06), transparent 70%)' }} />

        <div className="relative flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 rounded-md flex items-center justify-center bg-violet-500/20">
                <DynamicIcon name="Calendar" size={12} className="text-violet-400" />
              </div>
              <span className="text-xs text-violet-400/80 font-mono">
                {format(new Date(), 'EEEE, MMMM d, yyyy')}
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-white mb-1"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Welcome back, {user?.first_name || user?.username}! 🚀
            </h1>
            <p className="text-sm text-white/45">
              You've completed{' '}
              <span className="text-emerald-400 font-semibold">{stats?.completed || 0} tasks</span>{' '}
              {stats?.high_priority > 0 && (
                <>with <span className="text-rose-400 font-semibold">{stats.high_priority} high priority</span> still pending</>
              )}
            </p>
          </div>

          {/* Progress ring */}
          <div className="flex flex-col items-center gap-1">
            <ProgressRing
              value={stats?.completion_rate || 0}
              size={80}
              strokeWidth={6}
              color="#8B5CF6"
            />
            <span className="text-xs text-white/30 font-mono">completion</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="relative mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] text-white/30 font-mono">Overall Progress</span>
            <span className="text-[11px] text-violet-400 font-mono font-bold">
              {stats?.completed || 0}/{stats?.total || 0}
            </span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden bg-white/[0.06]">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${stats?.completion_rate || 0}%`,
                background: 'linear-gradient(90deg, #7C3AED, #22D3EE)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map((card, i) => (
          <div
            key={card.key}
            className="glass-card-hover p-5"
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: card.bg }}>
                <DynamicIcon name={card.icon} size={19} style={{ color: card.color }} strokeWidth={1.8} />
              </div>
              <div className={`flex items-center gap-0.5 text-[11px] font-mono font-bold ${card.trendUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                <DynamicIcon
                  name={card.trendUp ? 'TrendingUp' : 'TrendingDown'}
                  size={12}
                />
                {card.trend}
              </div>
            </div>
            <p className="text-3xl font-bold text-white mb-0.5"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              {stats?.[card.key] ?? (
                <span className="text-xl text-white/20 font-mono">—</span>
              )}
            </p>
            <p className="text-xs text-white/40">{card.label}</p>

            {/* Mini bar */}
            <div className="mt-3 h-0.5 rounded-full overflow-hidden bg-white/[0.06]">
              <div
                className="h-full rounded-full"
                style={{
                  width: stats?.total
                    ? `${Math.min(100, ((stats[card.key] || 0) / stats.total) * 100)}%`
                    : '0%',
                  background: card.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Recent tasks */}
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-violet-500/15 flex items-center justify-center">
                <DynamicIcon name="ListTodo" size={14} className="text-violet-400" />
              </div>
              <h3 className="text-sm font-bold text-white"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Recent Tasks
              </h3>
            </div>
            <span className="text-xs text-white/25 font-mono">{tasks.length} total</span>
          </div>

          <div className="space-y-2">
            {loading ? (
              [1, 2, 3].map(i => <SkeletonCard key={i} />)
            ) : recentTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-14 h-14 rounded-2xl bg-white/[0.04] flex items-center justify-center mb-3">
                  <DynamicIcon name="ListTodo" size={24} className="text-white/15" />
                </div>
                <p className="text-sm text-white/30">No tasks yet</p>
                <p className="text-xs text-white/15 mt-0.5">Create your first task to get started</p>
              </div>
            ) : (
              recentTasks.map(task => (
                <div key={task.id}
                  className="flex items-center gap-3 p-3 rounded-xl border border-white/[0.04]
                    hover:bg-white/[0.025] hover:border-white/[0.08] transition-all duration-200 group">
                  {/* Task icon */}
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${task.color || '#8B5CF6'}15` }}>
                    <DynamicIcon
                      name={task.icon || 'ListTodo'}
                      size={15}
                      style={{ color: task.color || '#8B5CF6' }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white/85 truncate"
                      style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      {task.title}
                    </p>
                    {task.category_detail && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <DynamicIcon
                          name={task.category_detail.icon || 'FolderOpen'}
                          size={10}
                          style={{ color: task.category_detail.color }}
                        />
                        <p className="text-[11px] text-white/30">{task.category_detail.name}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Quick stats */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center">
                <DynamicIcon name="Zap" size={14} className="text-amber-400" />
              </div>
              <h3 className="text-sm font-bold text-white"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Quick Stats
              </h3>
            </div>

            <div className="space-y-3">
              {[
                { label: 'Pending', value: stats?.pending || 0, icon: 'Clock', color: '#FBBF24' },
                { label: 'High Priority', value: stats?.high_priority || 0, icon: 'Flame', color: '#FB7185' },
                { label: 'Overdue', value: stats?.overdue || 0, icon: 'AlertTriangle', color: '#F43F5E' },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DynamicIcon name={item.icon} size={13} style={{ color: item.color }} />
                    <span className="text-xs text-white/45">{item.label}</span>
                  </div>
                  <span className="text-sm font-bold font-mono" style={{ color: item.color }}>
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/15 flex items-center justify-center">
                <DynamicIcon name="FolderOpen" size={14} className="text-cyan-400" />
              </div>
              <h3 className="text-sm font-bold text-white"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Categories
              </h3>
            </div>

            {categories.length === 0 ? (
              <div className="text-center py-6">
                <DynamicIcon name="FolderOpen" size={24} className="text-white/10 mx-auto mb-2" />
                <p className="text-xs text-white/25">No categories</p>
              </div>
            ) : (
              <div className="space-y-2">
                {categories.slice(0, 5).map(cat => (
                  <div key={cat.id}
                    className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-white/[0.03] transition-colors">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${cat.color}18` }}>
                      <DynamicIcon
                        name={cat.icon || 'FolderOpen'}
                        size={13}
                        style={{ color: cat.color }}
                      />
                    </div>
                    <span className="text-xs text-white/60 flex-1 truncate">{cat.name}</span>
                    <span className="text-[11px] text-white/25 font-mono">{cat.task_count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}