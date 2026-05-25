import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Tag } from 'lucide-react'

const SUGGESTIONS = [
  { label: 'Design', color: '#7c3aed', bg: '#ede9fe' },
  { label: 'Tech', color: '#0ea5e9', bg: '#e0f2fe' },
  { label: 'Startup', color: '#f97316', bg: '#ffedd5' },
  { label: 'AI/ML', color: '#5b4fcf', bg: '#ede9ff' },
  { label: 'Writing', color: '#16a34a', bg: '#dcfce7' },
  { label: 'Finance', color: '#d97706', bg: '#fef3c7' },
  { label: 'Health', color: '#e11d48', bg: '#ffe4e6' },
  { label: 'Music', color: '#0d9488', bg: '#ccfbf1' },
  { label: 'Gaming', color: '#7c3aed', bg: '#ede9fe' },
  { label: 'Science', color: '#0ea5e9', bg: '#e0f2fe' },
]

export default function InterestTags({ initial = [], onChange }) {
  const [selected, setSelected] = useState(initial)
  const [custom, setCustom] = useState('')
  const [showInput, setShowInput] = useState(false)

  const toggle = (tag) => {
    const next = selected.find(s => s.label === tag.label)
      ? selected.filter(s => s.label !== tag.label)
      : [...selected, tag]
    setSelected(next)
    onChange?.(next)
  }

  const addCustom = () => {
    if (!custom.trim()) return
    const tag = { label: custom.trim(), color: 'var(--accent)', bg: 'var(--accent-light)' }
    const next = [...selected, tag]
    setSelected(next)
    onChange?.(next)
    setCustom('')
    setShowInput(false)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Tag size={14} style={{ color: 'var(--accent)' }} />
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Interests</span>
      </div>

      {/* Selected */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {selected.map(tag => (
              <motion.div key={tag.label} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{ background: tag.bg, color: tag.color, border: `1.5px solid ${tag.color}30` }}>
                {tag.label}
                <button onClick={() => toggle(tag)} className="rounded-full p-0.5 transition-all"
                  style={{ opacity: 0.6 }} onMouseEnter={e => e.target.style.opacity = 1} onMouseLeave={e => e.target.style.opacity = 0.6}>
                  <X size={10} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Suggestions */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.filter(s => !selected.find(sel => sel.label === s.label)).map((tag, i) => (
          <motion.button key={tag.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }} onClick={() => toggle(tag)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all"
            style={{ background: 'var(--surface)', color: 'var(--text-secondary)', border: '1.5px solid var(--border)' }}
            onMouseEnter={e => { e.currentTarget.style.background = tag.bg; e.currentTarget.style.color = tag.color; e.currentTarget.style.borderColor = tag.color + '40' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--surface)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)' }}>
            <Plus size={10} />{tag.label}
          </motion.button>
        ))}
      </div>

      {/* Custom input */}
      <AnimatePresence>
        {showInput ? (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} className="flex gap-2">
            <input value={custom} onChange={e => setCustom(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addCustom()}
              placeholder="Custom interest..." className="input-field text-sm flex-1 py-2" maxLength={20} autoFocus />
            <button onClick={addCustom} className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
              style={{ background: 'var(--accent)' }}>Add</button>
            <button onClick={() => setShowInput(false)} className="px-3 py-2 rounded-xl text-sm"
              style={{ color: 'var(--text-secondary)', border: '1.5px solid var(--border)' }}>✕</button>
          </motion.div>
        ) : (
          <button onClick={() => setShowInput(true)}
            className="flex items-center gap-1.5 text-xs font-medium transition-all px-3 py-1.5 rounded-full"
            style={{ color: 'var(--accent)', border: '1.5px dashed rgba(91,79,207,0.3)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <Plus size={11} /> Add custom
          </button>
        )}
      </AnimatePresence>
    </div>
  )
}