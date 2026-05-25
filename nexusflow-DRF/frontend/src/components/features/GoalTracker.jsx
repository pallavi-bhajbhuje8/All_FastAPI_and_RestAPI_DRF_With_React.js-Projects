import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Target, Plus, CheckCircle2, Circle, Flame } from 'lucide-react'

const INITIAL_GOALS = [
  { id: 1, title: 'Post 5 times this week', current: 3, target: 5, unit: 'posts', color: '#5b4fcf', streak: 4 },
  { id: 2, title: 'Grow to 1K followers', current: 847, target: 1000, unit: 'followers', color: '#0ea5e9', streak: 0 },
  { id: 3, title: 'Engage with 20 creators', current: 12, target: 20, unit: 'engagements', color: '#16a34a', streak: 7 },
  { id: 4, title: 'Share 3 articles', current: 3, target: 3, unit: 'articles', color: '#d97706', streak: 2 },
]

export default function GoalTracker() {
  const [goals, setGoals] = useState(INITIAL_GOALS)

  const increment = (id) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, current: Math.min(g.current + 1, g.target) } : g))
  }

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <div className="flex items-center gap-2">
          <Target size={16} style={{ color: 'var(--accent)' }} />
          <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Weekly Goals</h3>
        </div>
        <button className="p-1.5 rounded-lg transition-all" style={{ color: 'var(--accent)' }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <Plus size={14} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        {goals.map((goal, i) => {
          const pct = Math.round((goal.current / goal.target) * 100)
          const done = goal.current >= goal.target
          return (
            <motion.div key={goal.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <button onClick={() => !done && increment(goal.id)} className="flex-shrink-0">
                    {done
                      ? <CheckCircle2 size={18} style={{ color: goal.color }} />
                      : <Circle size={18} style={{ color: 'var(--border-strong)', cursor: 'pointer' }} />}
                  </button>
                  <span className="text-sm font-medium truncate"
                    style={{ color: done ? 'var(--text-tertiary)' : 'var(--text-primary)', textDecoration: done ? 'line-through' : 'none' }}>
                    {goal.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {goal.streak > 0 && (
                    <div className="flex items-center gap-0.5 px-2 py-0.5 rounded-full"
                      style={{ background: '#fef3c7', border: '1px solid #fbbf24' }}>
                      <Flame size={10} style={{ color: '#d97706' }} />
                      <span className="text-xs font-bold" style={{ color: '#d97706' }}>{goal.streak}</span>
                    </div>
                  )}
                  <span className="text-xs font-bold" style={{ color: goal.color }}>{goal.current}/{goal.target}</span>
                </div>
              </div>

              <div className="relative h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full"
                  style={{ background: done ? `linear-gradient(90deg, ${goal.color}, ${goal.color}cc)` : `linear-gradient(90deg, ${goal.color}, ${goal.color}99)`, boxShadow: done ? `0 0 8px ${goal.color}60` : 'none' }}
                />
              </div>

              <div className="flex justify-between items-center">
                <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{goal.unit}</span>
                <span className="text-xs font-semibold" style={{ color: done ? goal.color : 'var(--text-tertiary)' }}>
                  {done ? '✓ Complete!' : `${pct}%`}
                </span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}