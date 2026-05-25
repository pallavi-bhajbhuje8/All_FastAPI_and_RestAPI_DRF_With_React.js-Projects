import React from 'react'
import { Clock } from 'lucide-react'

export default function ReadingTime({ content = '' }) {
  const words = content.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 200))
  const seconds = Math.round((words / 200) * 60)

  const level = minutes <= 1 ? 'Quick read' : minutes <= 3 ? 'Short read' : minutes <= 7 ? 'Medium read' : 'Long read'
  const levelColor = minutes <= 1 ? 'var(--neon)' : minutes <= 3 ? 'var(--plasma)' : minutes <= 7 ? 'var(--gold)' : 'var(--ember)'
  const levelBg = minutes <= 1 ? 'var(--neon-light)' : minutes <= 3 ? 'var(--plasma-light)' : minutes <= 7 ? 'var(--gold-light)' : 'var(--ember-light)'

  if (words === 0) return null

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <Clock size={12} style={{ color: 'var(--text-tertiary)' }} />
        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {minutes} min read
        </span>
      </div>
      <div className="px-2.5 py-1 rounded-lg text-xs font-semibold"
        style={{ background: levelBg, color: levelColor, border: `1px solid ${levelColor}30` }}>
        {level}
      </div>
      <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{words} words</span>
    </div>
  )
}