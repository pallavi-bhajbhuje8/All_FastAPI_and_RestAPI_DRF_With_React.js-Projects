import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ArrowRight, Zap, LayoutDashboard, Kanban, ListTodo, Calendar, BarChart3, User, Plus, X } from 'lucide-react'
import DynamicIcon from './DynamicIcon'
import clsx from 'clsx'

const COMMANDS = [
  { id: 'dashboard', label: 'Go to Dashboard', icon: 'LayoutDashboard', path: '/dashboard', category: 'Navigation', shortcut: 'G D' },
  { id: 'board', label: 'Go to Board', icon: 'Kanban', path: '/board', category: 'Navigation', shortcut: 'G B' },
  { id: 'tasks', label: 'Go to Tasks', icon: 'ListTodo', path: '/tasks', category: 'Navigation', shortcut: 'G T' },
  { id: 'calendar', label: 'Go to Calendar', icon: 'Calendar', path: '/calendar', category: 'Navigation', shortcut: 'G C' },
  { id: 'analytics', label: 'Go to Analytics', icon: 'BarChart3', path: '/analytics', category: 'Navigation', shortcut: 'G A' },
  { id: 'profile', label: 'Go to Profile', icon: 'User', path: '/profile', category: 'Navigation', shortcut: 'G P' },
  { id: 'new-task', label: 'Create New Task', icon: 'Plus', action: 'new-task', category: 'Actions', shortcut: 'C T' },
  { id: 'filter-pending', label: 'Filter: Pending Tasks', icon: 'Clock', path: '/tasks?status=pending', category: 'Filters' },
  { id: 'filter-high', label: 'Filter: High Priority', icon: 'Flame', path: '/tasks?priority=high', category: 'Filters' },
  { id: 'filter-overdue', label: 'Filter: Overdue Tasks', icon: 'AlertTriangle', path: '/tasks?overdue=true', category: 'Filters' },
]

export default function CommandPalette({ isOpen, onClose, onNewTask }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef(null)

  const filtered = COMMANDS.filter(cmd =>
    cmd.label.toLowerCase().includes(query.toLowerCase()) ||
    cmd.category.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setSelected(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [isOpen])

  const execute = useCallback((cmd) => {
    if (cmd.path) navigate(cmd.path)
    if (cmd.action === 'new-task') onNewTask?.()
    onClose()
  }, [navigate, onNewTask, onClose])

  useEffect(() => {
    const handler = (e) => {
      if (!isOpen) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelected(s => Math.min(s + 1, filtered.length - 1))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelected(s => Math.max(s - 1, 0))
      }
      if (e.key === 'Enter' && filtered[selected]) {
        e.preventDefault()
        execute(filtered[selected])
      }
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, filtered, selected, execute, onClose])

  if (!isOpen) return null

  const categories = [...new Set(filtered.map(c => c.category))]

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />

      {/* Palette */}
      <div className="relative w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl animate-fade-up"
        style={{ background: '#0F0F1A', border: '1px solid rgba(255,255,255,0.08)' }}>

        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-white/[0.06]">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7C3AED, #22D3EE)' }}>
            <Zap className="w-4 h-4 text-white" />
          </div>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search commands, pages, actions..."
            value={query}
            onChange={e => { setQuery(e.target.value); setSelected(0) }}
            className="flex-1 bg-transparent outline-none text-white placeholder:text-white/25 text-sm"
          />
          <div className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] text-[10px] text-white/30 font-mono">ESC</kbd>
          </div>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-white/25 font-mono">No commands found</p>
            </div>
          ) : (
            categories.map(category => {
              const items = filtered.filter(c => c.category === category)
              return (
                <div key={category}>
                  <p className="px-4 py-1.5 text-[10px] uppercase tracking-widest text-white/25 font-mono">
                    {category}
                  </p>
                  {items.map((cmd, idx) => {
                    const globalIdx = filtered.indexOf(cmd)
                    return (
                      <button
                        key={cmd.id}
                        onClick={() => execute(cmd)}
                        onMouseEnter={() => setSelected(globalIdx)}
                        className={clsx(
                          'w-full flex items-center gap-3 px-4 py-2.5 transition-all duration-100',
                          selected === globalIdx ? 'bg-violet-500/10' : 'hover:bg-white/[0.03]'
                        )}
                      >
                        <div className={clsx(
                          'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 transition-all',
                          selected === globalIdx ? 'bg-violet-500/20' : 'bg-white/[0.04]'
                        )}>
                          <DynamicIcon
                            name={cmd.icon}
                            size={16}
                            className={selected === globalIdx ? 'text-violet-400' : 'text-white/40'}
                          />
                        </div>
                        <span className={clsx(
                          'flex-1 text-sm text-left',
                          selected === globalIdx ? 'text-white' : 'text-white/60'
                        )}>
                          {cmd.label}
                        </span>
                        {cmd.shortcut && (
                          <div className="flex items-center gap-1">
                            {cmd.shortcut.split(' ').map(k => (
                              <kbd key={k}
                                className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] text-[10px] text-white/25 font-mono">
                                {k}
                              </kbd>
                            ))}
                          </div>
                        )}
                        {selected === globalIdx && (
                          <ArrowRight className="w-4 h-4 text-violet-400" />
                        )}
                      </button>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-white/[0.06] flex items-center gap-4">
          {[['↑↓', 'Navigate'], ['↵', 'Select'], ['ESC', 'Close']].map(([key, label]) => (
            <div key={key} className="flex items-center gap-1.5">
              <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.06] text-[10px] text-white/25 font-mono">
                {key}
              </kbd>
              <span className="text-[10px] text-white/20">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}