import { useEffect, useRef, useState } from 'react'
import { Search, Bell, CheckCheck, Trash2, Send, BarChart2, Settings, Filter, RefreshCw, Pin, Archive, Download, X, Hash, Zap } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const COMMANDS = [
  { id: 'mark-all-read', label: 'Mark all as read', icon: CheckCheck, category: 'Actions', color: '#10b981', action: 'markAllRead' },
  { id: 'delete-read', label: 'Delete all read notifications', icon: Trash2, category: 'Actions', color: '#f43f5e', action: 'deleteAllRead' },
  { id: 'refresh', label: 'Refresh notifications', icon: RefreshCw, category: 'Actions', color: '#6c47ff', action: 'refresh' },
  { id: 'filter-unread', label: 'Show only unread', icon: Filter, category: 'Filter', color: '#0ea5e9', action: 'filterUnread' },
  { id: 'filter-success', label: 'Filter: Success', icon: Hash, category: 'Filter', color: '#10b981', action: 'filterSuccess' },
  { id: 'filter-error', label: 'Filter: Error', icon: Hash, category: 'Filter', color: '#f43f5e', action: 'filterError' },
  { id: 'filter-warning', label: 'Filter: Warning', icon: Hash, category: 'Filter', color: '#f59e0b', action: 'filterWarning' },
  { id: 'view-analytics', label: 'Open Analytics', icon: BarChart2, category: 'Navigation', color: '#6c47ff', action: 'viewAnalytics' },
  { id: 'view-settings', label: 'Open Settings', icon: Settings, category: 'Navigation', color: '#8f8fa8', action: 'viewSettings' },
  { id: 'export', label: 'Export notifications', icon: Download, category: 'Actions', color: '#6c47ff', action: 'export' },
  { id: 'bulk-mode', label: 'Toggle bulk select mode', icon: CheckCheck, category: 'Actions', color: '#f59e0b', action: 'bulkMode' },
  { id: 'sound-toggle', label: 'Toggle notification sound', icon: Zap, category: 'Settings', color: '#0ea5e9', action: 'soundToggle' },
  { id: 'reset-filters', label: 'Reset all filters', icon: X, category: 'Filter', color: '#f43f5e', action: 'resetFilters' },
]

export default function CommandPalette() {
  const { commandOpen, setCommandOpen, markAllRead, deleteAllRead, fetchNotifications, setFilter, resetFilters, setActiveTab, setExportOpen, toggleSelectMode, setSoundEnabled, soundEnabled } = useNotificationStore()
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef(null)

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.category.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    if (commandOpen) { setQuery(''); setActiveIdx(0); setTimeout(() => inputRef.current?.focus(), 50) }
  }, [commandOpen])

  useEffect(() => { setActiveIdx(0) }, [query])

  const execute = (cmd) => {
    setCommandOpen(false)
    const map = {
      markAllRead:   () => markAllRead(),
      deleteAllRead: () => deleteAllRead(),
      refresh:       () => fetchNotifications(true),
      filterUnread:  () => setFilter('read_status', false),
      filterSuccess: () => setFilter('type', 'success'),
      filterError:   () => setFilter('type', 'error'),
      filterWarning: () => setFilter('type', 'warning'),
      viewAnalytics: () => setActiveTab('analytics'),
      viewSettings:  () => setActiveTab('settings'),
      export:        () => setExportOpen(true),
      bulkMode:      () => toggleSelectMode(),
      soundToggle:   () => setSoundEnabled(!soundEnabled),
      resetFilters:  () => resetFilters(),
    }
    map[cmd.action]?.()
  }

  useEffect(() => {
    const handler = (e) => {
      if (!commandOpen) return
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx((i) => Math.min(i + 1, filtered.length - 1)) }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveIdx((i) => Math.max(i - 1, 0)) }
      if (e.key === 'Enter' && filtered[activeIdx]) execute(filtered[activeIdx])
      if (e.key === 'Escape') setCommandOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [commandOpen, filtered, activeIdx])

  if (!commandOpen) return null

  const categories = [...new Set(filtered.map((c) => c.category))]

  return (
    <div className="fixed inset-0 z-[9998] flex items-start justify-center pt-[15vh]" style={{ background: 'rgba(15,15,20,0.4)', backdropFilter: 'blur(4px)' }}
      onClick={() => setCommandOpen(false)}
    >
      <div
        className="w-full max-w-xl mx-4 animate-scale-in overflow-hidden"
        style={{ background: 'white', borderRadius: 20, boxShadow: '0 24px 80px rgba(108,71,255,0.2), 0 8px 24px rgba(0,0,0,0.12)', border: '1px solid rgba(108,71,255,0.15)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: '1px solid #f0f0f7' }}>
          <Search size={18} style={{ color: '#6c47ff' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search commands..."
            className="flex-1 text-base outline-none bg-transparent"
            style={{ color: '#1a1a24', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          />
          <kbd className="kbd">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-80 overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm" style={{ color: '#8f8fa8' }}>No commands found</div>
          ) : (
            categories.map((cat) => (
              <div key={cat}>
                <div className="px-5 py-2 text-xs font-mono font-600 uppercase tracking-wider" style={{ color: '#b4b4c8' }}>{cat}</div>
                {filtered.filter((c) => c.category === cat).map((cmd, i) => {
                  const globalIdx = filtered.indexOf(cmd)
                  const Icon = cmd.icon
                  return (
                    <button
                      key={cmd.id}
                      onClick={() => execute(cmd)}
                      onMouseEnter={() => setActiveIdx(globalIdx)}
                      className="w-full flex items-center gap-3 px-5 py-2.5 text-left transition-colors"
                      style={{
                        background: globalIdx === activeIdx ? 'rgba(108,71,255,0.06)' : 'transparent',
                        borderLeft: globalIdx === activeIdx ? `3px solid ${cmd.color}` : '3px solid transparent',
                      }}
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${cmd.color}15` }}>
                        <Icon size={15} style={{ color: cmd.color }} />
                      </div>
                      <span className="text-sm font-500" style={{ color: globalIdx === activeIdx ? '#1a1a24' : '#4a4a60', fontWeight: globalIdx === activeIdx ? 600 : 500 }}>
                        {cmd.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3" style={{ borderTop: '1px solid #f0f0f7' }}>
          <div className="flex items-center gap-3 text-xs" style={{ color: '#b4b4c8' }}>
            <span><kbd className="kbd">↑↓</kbd> navigate</span>
            <span><kbd className="kbd">↵</kbd> select</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs" style={{ color: '#b4b4c8' }}>
            <Zap size={11} style={{ color: '#6c47ff' }} />
            <span style={{ color: '#6c47ff', fontWeight: 600 }}>Command Palette</span>
          </div>
        </div>
      </div>
    </div>
  )
}