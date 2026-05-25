import { useEffect, useRef, useCallback } from 'react'
import {
  CheckCheck, Trash2, RefreshCw, Inbox, List, Layers,
} from 'lucide-react'
// REMOVED: CheckSquare (doesn't exist in all versions)
import useNotificationStore from '../store/notificationStore'
import NotificationItem from './NotificationItem'
import FilterBar from './FilterBar'
import BulkActionBar from './BulkActionBar'

function Skeleton() {
  return (
    <div className="flex gap-3 p-4">
      <div
        className="w-11 h-11 rounded-2xl flex-shrink-0 animate-shimmer"
        style={{ background: '#f0f0f7' }}
      />
      <div className="flex-1 space-y-2 pt-1">
        <div
          className="h-3.5 rounded-full animate-shimmer"
          style={{ width: '60%', background: '#f0f0f7' }}
        />
        <div
          className="h-3 rounded-full animate-shimmer"
          style={{ width: '90%', background: '#f0f0f7' }}
        />
        <div
          className="h-3 rounded-full animate-shimmer"
          style={{ width: '45%', background: '#f0f0f7' }}
        />
      </div>
    </div>
  )
}

// ── Checkbox icon replacement ─────────────────────────────────────────────────
function SelectIcon({ active }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="1" y="1" width="12" height="12" rx="3"
        stroke={active ? '#6c47ff' : '#b4b4c8'}
        strokeWidth="1.5"
        fill={active ? '#6c47ff' : 'none'}
      />
      {active && (
        <path
          d="M4 7l2 2 4-4"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

export default function NotificationPanel() {
  const {
    total, hasMore, isLoading, isFetchingMore,
    unreadCount, markAllRead, deleteAllRead,
    fetchMore, fetchNotifications,
    isSelectMode, toggleSelectMode,
    viewMode, setViewMode,
    getFiltered,
  } = useNotificationStore()

  const scrollRef = useRef(null)
  const filtered  = getFiltered()

  // ── Infinite scroll ───────────────────────────────────────────────────────
  const handleScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 100
    if (nearBottom && hasMore && !isFetchingMore) fetchMore()
  }, [hasMore, isFetchingMore, fetchMore])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.addEventListener('scroll', handleScroll, { passive: true })
    return () => el.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  const empty = !isLoading && filtered.length === 0

  return (
    <div className="flex flex-col h-full">

      {/* ── Panel header ─────────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 px-5 py-4"
        style={{ borderBottom: '1px solid #f0f0f7' }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2
              className="font-body text-base"
              style={{ color: '#1a1a24', fontWeight: 700 }}
            >
              All Notifications
            </h2>
            <p className="text-xs font-mono mt-0.5" style={{ color: '#8f8fa8' }}>
              {total} total ·{' '}
              <span style={{ color: '#f59e0b', fontWeight: 700 }}>
                {unreadCount.display} unread
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* View mode toggle */}
            <div
              className="flex items-center gap-0.5 p-1 rounded-xl"
              style={{ background: '#f0f0f7' }}
            >
              {[
                { v: 'list',    icon: List   },
                { v: 'compact', icon: Layers },
              ].map(({ v, icon: Icon }) => (
                <button
                  key={v}
                  onClick={() => setViewMode(v)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                  style={{
                    background: viewMode === v ? 'white' : 'transparent',
                    boxShadow:  viewMode === v ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  <Icon
                    size={13}
                    style={{ color: viewMode === v ? '#6c47ff' : '#8f8fa8' }}
                  />
                </button>
              ))}
            </div>

            {/* Bulk select toggle */}
            <button
              onClick={toggleSelectMode}
              className="btn btn-ghost text-xs gap-1.5"
              style={{
                color:      isSelectMode ? '#6c47ff' : '#8f8fa8',
                background: isSelectMode ? '#f4f1ff' : 'transparent',
                fontWeight: 600,
                border:     isSelectMode ? '1px solid rgba(108,71,255,0.2)' : '1px solid transparent',
              }}
            >
              <SelectIcon active={isSelectMode} />
              Select
            </button>

            {/* Refresh */}
            <button
              onClick={() => fetchNotifications(true)}
              className="btn btn-ghost p-2 tooltip"
              data-tip="Refresh"
            >
              <RefreshCw
                size={13}
                className={isLoading ? 'animate-spin' : ''}
                style={{ color: '#8f8fa8' }}
              />
            </button>

            {/* Mark all read */}
            {unreadCount.count > 0 && (
              <button onClick={markAllRead} className="btn btn-success text-xs">
                <CheckCheck size={13} />
                All read
              </button>
            )}

            {/* Clear read */}
            <button onClick={deleteAllRead} className="btn btn-danger text-xs">
              <Trash2 size={13} />
              Clear read
            </button>
          </div>
        </div>

        <FilterBar />
      </div>

      {/* ── Bulk action bar ───────────────────────────────────────────── */}
      <BulkActionBar />

      {/* ── Notification list ─────────────────────────────────────────── */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div>
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} />
            ))}
          </div>
        ) : empty ? (
          <div className="flex flex-col items-center justify-center h-full py-20 gap-4">
            <div
              className="w-16 h-16 rounded-3xl flex items-center justify-center"
              style={{ background: '#f4f1ff', border: '2px dashed #c4b8ff' }}
            >
              <Inbox size={24} style={{ color: '#6c47ff', opacity: 0.6 }} />
            </div>
            <div className="text-center">
              <p
                className="font-body text-sm"
                style={{ color: '#4a4a60', fontWeight: 600 }}
              >
                Nothing here
              </p>
              <p
                className="text-xs font-mono mt-1"
                style={{ color: '#b4b4c8' }}
              >
                Try changing your filters
              </p>
            </div>
          </div>
        ) : (
          <div
            className={`p-3 ${viewMode === 'compact' ? 'space-y-0.5' : 'space-y-1'}`}
          >
            {filtered.map((n, i) => (
              <NotificationItem
                key={n.id}
                notification={n}
                index={i}
                viewMode={viewMode}
              />
            ))}

            {isFetchingMore && (
              <div className="py-4 flex justify-center">
                <div
                  className="flex items-center gap-2 text-xs font-mono"
                  style={{ color: '#8f8fa8' }}
                >
                  <RefreshCw size={12} className="animate-spin" />
                  Loading more...
                </div>
              </div>
            )}

            {!hasMore && filtered.length > 0 && (
              <div className="py-6 text-center">
                <span
                  className="text-xs font-mono"
                  style={{ color: '#d4d4e0' }}
                >
                  — End of notifications —
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}