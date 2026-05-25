import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const MOODS = [
  { emoji: '🚀', label: 'Building', color: '#5b4fcf', bg: '#ede9ff' },
  { emoji: '🔥', label: 'On Fire', color: '#e11d48', bg: '#ffe4e6' },
  { emoji: '💡', label: 'Inspired', color: '#d97706', bg: '#fef3c7' },
  { emoji: '🎯', label: 'Focused', color: '#0ea5e9', bg: '#e0f2fe' },
  { emoji: '🌱', label: 'Growing', color: '#16a34a', bg: '#dcfce7' },
  { emoji: '😴', label: 'Resting', color: '#78716c', bg: '#f5f5f4' },
  { emoji: '🎨', label: 'Creating', color: '#7c3aed', bg: '#ede9fe' },
  { emoji: '☕', label: 'Caffeinated', color: '#92400e', bg: '#fef3c7' },
]

export default function MoodSelector({ currentMood, onSelect }) {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(currentMood || null)

  const pick = (mood) => {
    setSelected(mood)
    onSelect?.(mood)
    setOpen(false)
  }

  return (
    <div className="relative inline-block">
      <motion.button onClick={() => setOpen(!open)} whileTap={{ scale: 0.95 }}
        className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all"
        style={{
          background: selected ? selected.bg : 'var(--surface)',
          border: `1.5px solid ${selected ? selected.color + '40' : 'var(--border)'}`,
          color: selected ? selected.color : 'var(--text-secondary)',
        }}>
        <span className="text-base">{selected ? selected.emoji : '😶'}</span>
        <span>{selected ? selected.label : 'Set mood'}</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} className="ml-1">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, scale: 0.9, y: -8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -8 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute top-12 left-0 z-50 rounded-2xl p-3 grid grid-cols-4 gap-2 w-[280px]"
            style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)', boxShadow: 'var(--shadow-lg)' }}>
            {MOODS.map((mood, i) => (
              <motion.button key={mood.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }} onClick={() => pick(mood)}
                className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl transition-all"
                style={{ background: selected?.label === mood.label ? mood.bg : 'transparent' }}
                onMouseEnter={e => e.currentTarget.style.background = mood.bg}
                onMouseLeave={e => e.currentTarget.style.background = selected?.label === mood.label ? mood.bg : 'transparent'}>
                <span className="text-2xl">{mood.emoji}</span>
                <span className="text-[10px] font-semibold" style={{ color: mood.color }}>{mood.label}</span>
              </motion.button>
            ))}
            {selected && (
              <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                onClick={() => { setSelected(null); onSelect?.(null); setOpen(false) }}
                className="col-span-4 py-2 rounded-xl text-xs font-semibold transition-all"
                style={{ color: 'var(--text-secondary)', border: '1px dashed var(--border)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                Clear mood
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}