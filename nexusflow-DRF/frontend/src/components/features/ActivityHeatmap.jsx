import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity } from 'lucide-react'

const generateData = () => {
  const data = []
  for (let i = 51; i >= 0; i--) {
    const week = []
    for (let d = 0; d < 7; d++) {
      week.push(Math.random() > 0.4 ? Math.floor(Math.random() * 10) : 0)
    }
    data.push(week)
  }
  return data
}

const HEATMAP_DATA = generateData()
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function ActivityHeatmap() {
  const [hovered, setHovered] = useState(null)
  const totalActivity = HEATMAP_DATA.flat().reduce((s, v) => s + v, 0)

  const getColor = (value) => {
    if (value === 0) return { bg: 'var(--border)', border: 'transparent' }
    const intensities = [
      { bg: '#ede9ff', border: 'rgba(91,79,207,0.2)' },
      { bg: '#c4b8f5', border: 'rgba(91,79,207,0.3)' },
      { bg: '#9b8eeb', border: 'rgba(91,79,207,0.4)' },
      { bg: '#7264e1', border: 'rgba(91,79,207,0.5)' },
      { bg: '#5b4fcf', border: 'rgba(91,79,207,0.6)' },
    ]
    return intensities[Math.min(Math.floor(value / 2), 4)]
  }

  return (
    <div className="rounded-2xl p-5" style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity size={16} style={{ color: 'var(--accent)' }} />
          <h3 className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Activity</h3>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
          style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>
          {totalActivity} interactions
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="flex gap-1" style={{ minWidth: 'max-content' }}>
          {HEATMAP_DATA.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((value, di) => {
                const color = getColor(value)
                const isHovered = hovered?.w === wi && hovered?.d === di
                return (
                  <motion.div key={di} whileHover={{ scale: 1.3 }}
                    onMouseEnter={() => setHovered({ w: wi, d: di, value })}
                    onMouseLeave={() => setHovered(null)}
                    className="w-3 h-3 rounded-sm cursor-pointer transition-all"
                    style={{ background: color.bg, border: `1px solid ${color.border}`, boxShadow: isHovered && value > 0 ? '0 0 8px rgba(91,79,207,0.4)' : 'none' }}
                    title={`${value} activities`}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-3">
        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Less</span>
        {[0, 2, 4, 6, 8].map(v => {
          const c = getColor(v)
          return <div key={v} className="w-3 h-3 rounded-sm" style={{ background: c.bg, border: `1px solid ${c.border}` }} />
        })}
        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>More</span>
        {hovered && (
          <span className="ml-auto text-xs font-medium" style={{ color: 'var(--accent)' }}>
            {hovered.value} activities
          </span>
        )}
      </div>
    </div>
  )
}