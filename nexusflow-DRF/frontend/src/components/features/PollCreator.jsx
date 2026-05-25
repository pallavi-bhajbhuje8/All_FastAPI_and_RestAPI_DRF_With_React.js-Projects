import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BarChart2, Plus, X, Clock, ChevronRight } from 'lucide-react'

export default function PollCreator({ onClose, onSubmit }) {
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])
  const [duration, setDuration] = useState('1d')
  const durations = ['1h', '6h', '1d', '3d', '7d']

  const addOption = () => options.length < 4 && setOptions([...options, ''])
  const removeOption = (i) => options.length > 2 && setOptions(options.filter((_, idx) => idx !== i))
  const updateOption = (i, v) => setOptions(options.map((o, idx) => idx === i ? v : o))

  const handleSubmit = () => {
    if (!question.trim() || options.filter(o => o.trim()).length < 2) return
    onSubmit?.({ question, options: options.filter(o => o.trim()), duration })
    onClose?.()
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
      className="rounded-2xl overflow-hidden"
      style={{ background: 'var(--elevated)', border: '1.5px solid var(--border)', boxShadow: 'var(--shadow-lg)' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent-light)' }}>
            <BarChart2 size={16} style={{ color: 'var(--accent)' }} />
          </div>
          <span className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Create Poll</span>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg transition-all hover:bg-gray-100">
          <X size={14} style={{ color: 'var(--text-secondary)' }} />
        </button>
      </div>

      <div className="p-5 space-y-4">
        {/* Question */}
        <div>
          <label className="text-xs font-semibold mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>QUESTION</label>
          <textarea value={question} onChange={e => setQuestion(e.target.value)}
            placeholder="Ask your community something..."
            className="input-field resize-none text-sm" rows={2} maxLength={140} />
          <p className="text-right text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>{140 - question.length}</p>
        </div>

        {/* Options */}
        <div>
          <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--text-secondary)' }}>OPTIONS</label>
          <div className="space-y-2">
            <AnimatePresence>
              {options.map((opt, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                  className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{ background: 'var(--accent-light)', color: 'var(--accent)', border: '1.5px solid rgba(91,79,207,0.2)' }}>
                    {String.fromCharCode(65 + i)}
                  </div>
                  <input value={opt} onChange={e => updateOption(i, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                    className="input-field flex-1 text-sm py-2" maxLength={60} />
                  {options.length > 2 && (
                    <button onClick={() => removeOption(i)}
                      className="p-1.5 rounded-lg transition-all" style={{ color: 'var(--ember)' }}
                      onMouseEnter={e => e.target.style.background = 'var(--ember-light)'}
                      onMouseLeave={e => e.target.style.background = 'transparent'}>
                      <X size={12} />
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {options.length < 4 && (
              <button onClick={addOption}
                className="flex items-center gap-2 w-full py-2 px-3 rounded-xl text-sm font-medium transition-all"
                style={{ color: 'var(--accent)', border: '1.5px dashed rgba(91,79,207,0.3)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <Plus size={14} /> Add option
              </button>
            )}
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--text-secondary)' }}>
            <Clock size={12} className="inline mr-1" />DURATION
          </label>
          <div className="flex gap-2">
            {durations.map(d => (
              <button key={d} onClick={() => setDuration(d)}
                className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: duration === d ? 'var(--accent)' : 'var(--surface)',
                  color: duration === d ? 'white' : 'var(--text-secondary)',
                  border: `1.5px solid ${duration === d ? 'var(--accent)' : 'var(--border)'}`,
                }}>
                {d}
              </button>
            ))}
          </div>
        </div>

        <button onClick={handleSubmit}
          className="w-full py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2 transition-all"
          style={{ background: 'linear-gradient(135deg, var(--accent), #4338ca)', boxShadow: 'var(--shadow-accent)' }}
          onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
          Launch Poll <ChevronRight size={16} />
        </button>
      </div>
    </motion.div>
  )
}