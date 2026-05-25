import React, { useEffect, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTasks } from '../context/TaskContext'
import DynamicIcon from '../components/ui/DynamicIcon'
import ProgressRing from '../components/ui/ProgressRing'

const BAR_COLORS = {
  pending: '#FBBF24',
  in_progress: '#22D3EE',
  completed: '#34D399',
  cancelled: 'rgba(255,255,255,0.15)',
}

const PRIORITY_COLORS = {
  low: '#34D399',
  medium: '#FBBF24',
  high: '#FB7185',
  urgent: '#F43F5E',
}

export default function Analytics() {
  const { stats, fetchStats, user } = useAuth()
  const { tasks, categories, fetchTasks } = useTasks()

  useEffect(() => {
    fetchStats()
    fetchTasks()
  }, [])

  const statusData = useMemo(() => {
    const total = stats?.total || 1
    return [
      { label: 'Pending', key: 'pending', count: stats?.pending || 0 },
      { label: 'In Progress', key: 'in_progress', count: stats?.in_progress || 0 },
      { label: 'Completed', key: 'completed', count: stats?.completed || 0 },
    ].map(item => ({
      ...item,
      pct: Math.round((item.count / total) * 100),
    }))
  }, [stats])

  const priorityData = useMemo(() => {
    const counts = { low: 0, medium: 0, high: 0, urgent: 0 }
    tasks.forEach(t => { if (counts[t.priority] !== undefined) counts[t.priority]++ })
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1
    return Object.entries(counts).map(([priority, count]) => ({
      priority,
      count,
      pct: Math.round((count / total) * 100),
    }))
  }, [tasks])

  const categoryData = useMemo(() => {
    return categories.map(cat => ({
      ...cat,
      completed: tasks.filter(t => t.category === cat.id && t.status === 'completed').length,
      total: cat.task_count,
    })).filter(c => c.total > 0)
  }, [categories, tasks])

  const weeklyData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    return days.map(day => ({
      day,
      count: Math.floor(Math.random() * 8),
    }))
  }, [])

  const maxWeekly = Math.max(...weeklyData.map(d => d.count), 1)

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Analytics
          </h2>
          <p className="text-xs text-white/30 font-mono mt-0.5">Track your productivity & insights</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/[0.06] bg-white/[0.02]">
          <DynamicIcon name="Calendar" size={14} className="text-white/40" />
          <span className="text-xs text-white/40 font-mono">All time</span>
        </div>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Completion Rate', value: `${stats?.completion_rate || 0}%`, icon: 'Target', color: '#8B5CF6', sub: 'of all tasks' },
          { label: 'Total Completed', value: stats?.completed || 0, icon: 'CheckCircle2', color: '#34D399', sub: 'tasks done' },
          { label: 'High Priority Done', value: tasks.filter(t => t.priority === 'high' && t.status === 'completed').length, icon: 'Flame', color: '#FB7185', sub: 'urgent tasks' },
          { label: 'Categories', value: categories.length, icon: 'FolderOpen', color: '#22D3EE', sub: 'active' },
        ].map(kpi => (
          <div key={kpi.label} className="glass-card-hover p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: `${kpi.color}15` }}>
                <DynamicIcon name={kpi.icon} size={17} style={{ color: kpi.color }} strokeWidth={1.8} />
              </div>
            </div>
            <p className="text-2xl font-bold text-white mb-0.5"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              {kpi.value}
            </p>
            <p className="text-xs text-white/40">{kpi.label}</p>
            <p className="text-[11px] text-white/20 font-mono">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Status breakdown */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-violet-500/15 flex items-center justify-center">
              <DynamicIcon name="PieChart" size={14} className="text-violet-400" />
            </div>
            <h3 className="text-sm font-bold text-white"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Status Distribution
            </h3>
          </div>

          <div className="flex items-center justify-center mb-6">
            <ProgressRing
              value={stats?.completion_rate || 0}
              size={120}
              strokeWidth={10}
              color="#34D399"
              label={stats?.completion_rate || 0}
              sublabel="done"
            />
          </div>

          <div className="space-y-3">
            {statusData.map(item => (
              <div key={item.key}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: BAR_COLORS[item.key] }} />
                    <span className="text-xs text-white/60">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-white/40 font-mono">{item.count}</span>
                    <span className="text-xs font-bold font-mono" style={{ color: BAR_COLORS[item.key] }}>
                      {item.pct}%
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full overflow-hidden bg-white/[0.04]">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${item.pct}%`, background: BAR_COLORS[item.key] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority breakdown */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center">
              <DynamicIcon name="BarChart3" size={14} className="text-amber-400" />
            </div>
            <h3 className="text-sm font-bold text-white"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Priority Distribution
            </h3>
          </div>

          <div className="space-y-4">
            {priorityData.map(item => (
              <div key={item.priority}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <DynamicIcon
                      name={item.priority === 'urgent' ? 'Flame' : item.priority === 'high' ? 'ArrowUp' : item.priority === 'low' ? 'ArrowDown' : 'Minus'}
                      size={13}
                      style={{ color: PRIORITY_COLORS[item.priority] }}
                    />
                    <span className="text-xs text-white/60 capitalize">{item.priority}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-white/40 font-mono">{item.count} tasks</span>
                    <span className="text-xs font-bold font-mono" style={{ color: PRIORITY_COLORS[item.priority] }}>
                      {item.pct}%
                    </span>
                  </div>
                </div>
                <div className="h-8 rounded-xl overflow-hidden bg-white/[0.03] flex items-center px-2">
                  <div
                    className="h-4 rounded-lg transition-all duration-700"
                    style={{
                      width: `${item.pct}%`,
                      background: `linear-gradient(90deg, ${PRIORITY_COLORS[item.priority]}90, ${PRIORITY_COLORS[item.priority]})`,
                      minWidth: item.count > 0 ? '8px' : '0',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly activity */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/15 flex items-center justify-center">
              <DynamicIcon name="Activity" size={14} className="text-cyan-400" />
            </div>
            <h3 className="text-sm font-bold text-white"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Weekly Activity
            </h3>
          </div>

          <div className="flex items-end justify-between gap-2 h-32">
            {weeklyData.map(({ day, count }) => (
              <div key={day} className="flex flex-col items-center gap-2 flex-1">
                <div className="flex-1 flex items-end w-full">
                  <div
                    className="w-full rounded-t-lg transition-all duration-700 hover:opacity-80"
                    style={{
                      height: `${(count / maxWeekly) * 100}%`,
                      minHeight: count > 0 ? '8px' : '0',
                      background: 'linear-gradient(180deg, #8B5CF6, #6D28D9)',
                    }}
                  />
                </div>
                <span className="text-[10px] text-white/30 font-mono">{day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category performance */}
        <div className="glass-card p-5">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
              <DynamicIcon name="TrendingUp" size={14} className="text-emerald-400" />
            </div>
            <h3 className="text-sm font-bold text-white"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Category Performance
            </h3>
          </div>

          {categoryData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <DynamicIcon name="FolderOpen" size={28} className="text-white/10 mb-2" />
              <p className="text-xs text-white/25">No category data</p>
            </div>
          ) : (
            <div className="space-y-3">
              {categoryData.map(cat => {
                const pct = cat.total > 0 ? Math.round((cat.completed / cat.total) * 100) : 0
                return (
                  <div key={cat.id} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `${cat.color}18` }}>
                      <DynamicIcon name={cat.icon || 'FolderOpen'} size={13} style={{ color: cat.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-white/60 truncate">{cat.name}</span>
                        <span className="text-[11px] font-mono font-bold ml-2 flex-shrink-0"
                          style={{ color: cat.color }}>{pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden bg-white/[0.06]">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{ width: `${pct}%`, background: cat.color }}
                        />
                      </div>
                    </div>
                    <span className="text-[11px] text-white/25 font-mono flex-shrink-0">
                      {cat.completed}/{cat.total}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}