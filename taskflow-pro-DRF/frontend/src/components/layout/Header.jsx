import React, { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Plus, Bell, Command, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useTasks } from '../../context/TaskContext'
import DynamicIcon from '../ui/DynamicIcon'
import NotificationPanel from '../ui/NotificationPanel'
import clsx from 'clsx'

const PAGE_META = {
  '/dashboard': { title: 'Dashboard', icon: 'LayoutDashboard', desc: 'Overview & insights' },
  '/board': { title: 'Kanban Board', icon: 'Kanban', desc: 'Drag & drop tasks' },
  '/tasks': { title: 'All Tasks', icon: 'ListTodo', desc: 'Manage your tasks' },
  '/calendar': { title: 'Calendar', icon: 'Calendar', desc: 'Timeline view' },
  '/analytics': { title: 'Analytics', icon: 'BarChart3', desc: 'Track performance' },
  '/profile': { title: 'Profile', icon: 'User', desc: 'Settings & account' },
}

const MOCK_UNREAD = 2

export default function Header({ onNewTask, onCommandPalette }) {
  const { user } = useAuth()
  const { tasks } = useTasks()
  const location = useLocation()
  const navigate = useNavigate()
  const [showNotifications, setShowNotifications] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const notifRef = useRef(null)

  const meta = PAGE_META[location.pathname] || PAGE_META['/dashboard']

  // Search tasks locally
  useEffect(() => {
    if (searchQuery.trim() && tasks.length > 0) {
      const q = searchQuery.toLowerCase()
      const results = tasks.filter(t =>
        t.title.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q)
      ).slice(0, 5)
      setSearchResults(results)
    } else {
      setSearchResults([])
    }
  }, [searchQuery, tasks])

  // Keyboard shortcut for command palette
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        onCommandPalette?.()
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onCommandPalette])

  const greeting = (() => {
    const h = new Date().getHours()
    if (h < 12) return '☀️ Good morning'
    if (h < 17) return '🌤️ Good afternoon'
    return '🌙 Good evening'
  })()

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-white/[0.04] flex-shrink-0"
      style={{ background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(20px)' }}>

      {/* Left: Page identity */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <DynamicIcon name={meta.icon} size={16} className="text-white/60" />
        </div>
        <div className="min-w-0 hidden sm:block">
          <h2 className="text-sm font-bold text-white leading-none"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {meta.title}
          </h2>
          <p className="text-[11px] text-white/30 font-mono mt-0.5">{meta.desc}</p>
        </div>
      </div>

      {/* Center: Search with live results */}
      <div className="relative hidden md:block w-64 lg:w-80">
        <div className={clsx(
          'flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200',
          'border',
          searchFocused
            ? 'border-violet-500/40 bg-violet-500/[0.04] shadow-[0_0_0_3px_rgba(139,92,246,0.08)]'
            : 'border-white/[0.06] bg-white/[0.02] hover:border-white/[0.10]'
        )}>
          <Search className="w-3.5 h-3.5 text-white/25 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => { setSearchFocused(false); setSearchQuery('') }, 200)}
            className="bg-transparent outline-none text-sm text-white/80 placeholder:text-white/20 flex-1 min-w-0"
          />
          <button
            onClick={onCommandPalette}
            className="hidden lg:flex items-center gap-1 px-1.5 py-0.5 rounded-md transition-colors
              border border-white/[0.06] hover:border-violet-500/30 hover:bg-violet-500/[0.06]"
          >
            <Command className="w-3 h-3 text-white/20" />
            <span className="text-[10px] text-white/20 font-mono">K</span>
          </button>
        </div>

        {/* Search dropdown results */}
        {searchFocused && searchResults.length > 0 && (
          <div className="absolute top-full mt-2 left-0 right-0 rounded-xl overflow-hidden shadow-2xl z-30 animate-fade-up"
            style={{ background: '#0F0F1A', border: '1px solid rgba(255,255,255,0.08)' }}>
            {searchResults.map(task => (
              <button
                key={task.id}
                onMouseDown={() => navigate(`/tasks?highlight=${task.id}`)}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/[0.04] transition-colors text-left"
              >
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: task.color }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white/80 truncate">{task.title}</p>
                  <p className="text-xs text-white/30 font-mono">{task.status}</p>
                </div>
                <DynamicIcon
                  name={task.priority === 'high' ? 'Flame' : task.priority === 'urgent' ? 'AlertTriangle' : 'Minus'}
                  size={13}
                  className={
                    task.priority === 'urgent' ? 'text-rose-400' :
                    task.priority === 'high' ? 'text-amber-400' : 'text-white/20'
                  }
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Greeting (lg only) */}
        <div className="hidden xl:block text-right mr-2">
          <p className="text-[11px] text-white/25 font-mono leading-none">{greeting}</p>
          <p className="text-xs font-semibold text-white/70 mt-0.5"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {user?.first_name || user?.username}
          </p>
        </div>

        {/* Command palette button */}
        <button
          onClick={onCommandPalette}
          className="md:hidden relative w-9 h-9 rounded-xl flex items-center justify-center
            border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-200"
        >
          <Search className="w-4 h-4 text-white/50" />
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(s => !s)}
            className={clsx(
              'relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200',
              'border',
              showNotifications
                ? 'bg-violet-500/10 border-violet-500/30 text-violet-400'
                : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05] text-white/50'
            )}
          >
            <Bell className="w-4 h-4" />
            {MOCK_UNREAD > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-violet-500
                border border-dark-950 animate-pulse" />
            )}
          </button>

          <NotificationPanel
            isOpen={showNotifications}
            onClose={() => setShowNotifications(false)}
          />
        </div>

        {/* New Task */}
        <button
          onClick={onNewTask}
          className="btn-primary flex items-center gap-2 text-sm py-2 px-4"
        >
          <DynamicIcon name="Plus" size={16} strokeWidth={2.5} />
          <span className="hidden sm:block">New Task</span>
        </button>
      </div>
    </header>
  )
}