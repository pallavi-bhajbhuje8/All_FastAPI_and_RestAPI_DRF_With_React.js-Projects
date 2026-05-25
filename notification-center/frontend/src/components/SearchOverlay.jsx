import { useRef, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen, filters, setSearch, getFiltered } = useNotificationStore()
  const inputRef = useRef(null)
  const filtered = getFiltered()

  useEffect(() => {
    if (searchOpen) setTimeout(() => inputRef.current?.focus(), 50)
  }, [searchOpen])

  if (!searchOpen) return null

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-start justify-center pt-[12vh]"
      style={{ background: 'rgba(15,15,20,0.3)', backdropFilter: 'blur(6px)' }}
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl mx-4 animate-scale-in"
        style={{ background: 'white', borderRadius: 20, boxShadow: '0 24px 80px rgba(108,71,255,0.18), 0 8px 24px rgba(0,0,0,0.1)', border: '1px solid rgba(108,71,255,0.12)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4">
          <Search size={20} style={{ color: '#6c47ff' }} />
          <input
            ref={inputRef}
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications by title, message, source..."
            className="flex-1 text-base outline-none bg-transparent"
            style={{ color: '#1a1a24', fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          />
          {filters.search && (
            <button onClick={() => setSearch('')} className="btn btn-ghost p-1">
              <X size={15} />
            </button>
          )}
          <kbd className="kbd">ESC</kbd>
        </div>

        {filters.search && (
          <div style={{ borderTop: '1px solid #f0f0f7', maxHeight: 320, overflowY: 'auto' }}>
            <div className="px-5 py-2 text-xs font-mono text-ink-400">
              {filtered.length} results for &ldquo;{filters.search}&rdquo;
            </div>
            {filtered.slice(0, 8).map((n) => {
              const colors = { success: '#10b981', error: '#f43f5e', info: '#0ea5e9', warning: '#f59e0b' }
              return (
                <div key={n.id} className="flex items-center gap-3 px-5 py-3 hover:bg-violet-pale2 transition-colors cursor-pointer">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: colors[n.type] }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-600 text-ink-800 truncate">{n.title}</div>
                    <div className="text-xs text-ink-500 truncate">{n.message}</div>
                  </div>
                  <span className="text-xs font-mono text-ink-400 flex-shrink-0">{n.source}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}