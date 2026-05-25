import React, { useState, useCallback } from 'react'
import { formatDistanceToNow } from 'date-fns'
import clsx from 'clsx'
import {
  Bell,
  X,
  CheckCircle2,
  Trash2,
  BellOff,
  Filter,
  RefreshCw,
} from 'lucide-react'
import DynamicIcon from './DynamicIcon'

// ============================================================
// 10 Rich Notification Types
// ============================================================
const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    type: 'task_completed',
    read: false,
    title: 'Task Completed! 🎉',
    message: '"Design new landing page" marked as done',
    icon: 'CheckCircle2',
    color: '#34D399',
    category: 'Tasks',
    time: new Date(Date.now() - 2 * 60 * 1000),
    actionLabel: 'View Task',
  },
  {
    id: 2,
    type: 'task_overdue',
    read: false,
    title: 'Task Overdue ⚠️',
    message: '"API Integration" passed its due date by 2 days',
    icon: 'AlertTriangle',
    color: '#FB7185',
    category: 'Urgent',
    time: new Date(Date.now() - 15 * 60 * 1000),
    actionLabel: 'Update Task',
  },
  {
    id: 3,
    type: 'task_created',
    read: false,
    title: 'New Task Created',
    message: '"Update documentation" added to your board',
    icon: 'Plus',
    color: '#8B5CF6',
    category: 'Tasks',
    time: new Date(Date.now() - 40 * 60 * 1000),
    actionLabel: 'Open Board',
  },
  {
    id: 4,
    type: 'reminder',
    read: false,
    title: 'Due Date Reminder',
    message: '"Team standup notes" is due in 1 hour',
    icon: 'Clock',
    color: '#FBBF24',
    category: 'Reminder',
    time: new Date(Date.now() - 1 * 60 * 60 * 1000),
    actionLabel: 'View Task',
  },
  {
    id: 5,
    type: 'high_priority',
    read: true,
    title: 'High Priority Alert',
    message: '"Client proposal" needs immediate attention',
    icon: 'Flame',
    color: '#F97316',
    category: 'Urgent',
    time: new Date(Date.now() - 2 * 60 * 60 * 1000),
    actionLabel: 'Review Now',
  },
  {
    id: 6,
    type: 'category_created',
    read: true,
    title: 'Category Added',
    message: 'New category "Marketing" created successfully',
    icon: 'FolderPlus',
    color: '#22D3EE',
    category: 'System',
    time: new Date(Date.now() - 3 * 60 * 60 * 1000),
    actionLabel: 'View Categories',
  },
  {
    id: 7,
    type: 'milestone',
    read: true,
    title: 'Milestone Reached 🏆',
    message: 'You completed 50 tasks total! Keep it up!',
    icon: 'Trophy',
    color: '#EAB308',
    category: 'Achievement',
    time: new Date(Date.now() - 5 * 60 * 60 * 1000),
    actionLabel: 'View Stats',
  },
  {
    id: 8,
    type: 'status_changed',
    read: true,
    title: 'Status Updated',
    message: '"Backend API" moved to In Progress',
    icon: 'Activity',
    color: '#A78BFA',
    category: 'Tasks',
    time: new Date(Date.now() - 8 * 60 * 60 * 1000),
    actionLabel: 'View Task',
  },
  {
    id: 9,
    type: 'weekly_report',
    read: true,
    title: 'Weekly Summary',
    message: 'You completed 12 tasks this week. 23% more than last week!',
    icon: 'BarChart3',
    color: '#06B6D4',
    category: 'Report',
    time: new Date(Date.now() - 24 * 60 * 60 * 1000),
    actionLabel: 'View Analytics',
  },
  {
    id: 10,
    type: 'comment_added',
    read: true,
    title: 'New Comment',
    message: 'A comment was added to "Homepage redesign"',
    icon: 'MessageSquare',
    color: '#EC4899',
    category: 'Social',
    time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    actionLabel: 'View Comment',
  },
]

// Category filter pills config
const CATEGORIES = ['All', 'Tasks', 'Urgent', 'Reminder', 'Achievement', 'System', 'Report', 'Social']

// Category color map
const CATEGORY_COLORS = {
  Tasks:       { bg: 'rgba(139,92,246,0.12)', text: '#A78BFA', border: 'rgba(139,92,246,0.25)' },
  Urgent:      { bg: 'rgba(251,113,133,0.12)', text: '#FB7185', border: 'rgba(251,113,133,0.25)' },
  Reminder:    { bg: 'rgba(251,191,36,0.12)', text: '#FBBF24', border: 'rgba(251,191,36,0.25)' },
  Achievement: { bg: 'rgba(234,179,8,0.12)', text: '#EAB308', border: 'rgba(234,179,8,0.25)' },
  System:      { bg: 'rgba(34,211,238,0.12)', text: '#22D3EE', border: 'rgba(34,211,238,0.25)' },
  Report:      { bg: 'rgba(6,182,212,0.12)', text: '#06B6D4', border: 'rgba(6,182,212,0.25)' },
  Social:      { bg: 'rgba(236,72,153,0.12)', text: '#EC4899', border: 'rgba(236,72,153,0.25)' },
}

// ============================================================
// Main Component
// ============================================================
export default function NotificationPanel({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)
  const [activeFilter, setActiveFilter] = useState('All')
  const [showUnreadOnly, setShowUnreadOnly] = useState(false)

  // ── Computed ────────────────────────────────────────────────
  const unreadCount = notifications.filter(n => !n.read).length

  const filtered = notifications.filter(n => {
    const categoryMatch = activeFilter === 'All' || n.category === activeFilter
    const readMatch = !showUnreadOnly || !n.read
    return categoryMatch && readMatch
  })

  // ── Actions ─────────────────────────────────────────────────
  const markRead = useCallback((id) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }, [])

  const removeOne = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const clearAll = useCallback(() => setNotifications([]), [])

  const resetAll = useCallback(() => {
    setNotifications(INITIAL_NOTIFICATIONS)
    setActiveFilter('All')
    setShowUnreadOnly(false)
  }, [])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Panel */}
      <div
        className="absolute right-0 top-12 z-50 rounded-2xl overflow-hidden shadow-2xl animate-fade-up"
        style={{
          width: '360px',
          background: '#0A0A12',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 25px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(139,92,246,0.08)',
        }}
      >

        {/* ── Header ───────────────────────────────────────── */}
        <div
          className="px-4 py-3.5"
          style={{
            background: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(10,10,18,0) 100%)',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
          }}
        >
          <div className="flex items-center justify-between">
            {/* Title */}
            <div className="flex items-center gap-2.5">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.2)' }}
              >
                <Bell className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <div>
                <p
                  className="text-sm font-bold text-white leading-none"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  Notifications
                </p>
                <p className="text-[10px] text-white/30 font-mono mt-0.5">
                  {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                </p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1">
              {/* Unread toggle */}
              <button
                onClick={() => setShowUnreadOnly(s => !s)}
                title={showUnreadOnly ? 'Show all' : 'Show unread only'}
                className={clsx(
                  'p-1.5 rounded-lg transition-all duration-200 text-xs font-mono',
                  showUnreadOnly
                    ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                    : 'text-white/25 hover:text-white/50 hover:bg-white/[0.05]'
                )}
              >
                <Filter className="w-3.5 h-3.5" />
              </button>

              {/* Mark all read */}
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  title="Mark all as read"
                  className="p-1.5 rounded-lg text-white/25 hover:text-emerald-400
                    hover:bg-emerald-500/10 transition-all duration-200"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Clear all */}
              {notifications.length > 0 && (
                <button
                  onClick={clearAll}
                  title="Clear all"
                  className="p-1.5 rounded-lg text-white/25 hover:text-rose-400
                    hover:bg-rose-500/10 transition-all duration-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Unread progress bar */}
          {notifications.length > 0 && (
            <div className="mt-3">
              <div className="h-0.5 rounded-full overflow-hidden bg-white/[0.05]">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${100 - (unreadCount / notifications.length) * 100}%`,
                    background: 'linear-gradient(90deg, #7C3AED, #22D3EE)',
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* ── Category Filter Pills ─────────────────────────── */}
        <div
          className="flex gap-1.5 px-3 py-2.5 overflow-x-auto"
          style={{
            borderBottom: '1px solid rgba(255,255,255,0.04)',
            scrollbarWidth: 'none',
          }}
        >
          {CATEGORIES.map(cat => {
            const isActive = activeFilter === cat
            const colors = CATEGORY_COLORS[cat]
            const catUnread = cat === 'All'
              ? unreadCount
              : notifications.filter(n => n.category === cat && !n.read).length

            return (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px]
                  font-semibold whitespace-nowrap transition-all duration-200 flex-shrink-0"
                style={isActive && colors ? {
                  background: colors.bg,
                  color: colors.text,
                  border: `1px solid ${colors.border}`,
                } : isActive ? {
                  background: 'rgba(139,92,246,0.15)',
                  color: '#A78BFA',
                  border: '1px solid rgba(139,92,246,0.3)',
                } : {
                  background: 'transparent',
                  color: 'rgba(255,255,255,0.3)',
                  border: '1px solid transparent',
                }}
              >
                {cat}
                {catUnread > 0 && (
                  <span
                    className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold"
                    style={{
                      background: isActive ? 'rgba(255,255,255,0.2)' : 'rgba(139,92,246,0.3)',
                      color: isActive ? 'white' : '#A78BFA',
                    }}
                  >
                    {catUnread}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* ── Notification List ─────────────────────────────── */}
        <div className="overflow-y-auto" style={{ maxHeight: '400px' }}>

          {/* Empty state */}
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-6">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <BellOff className="w-7 h-7 text-white/10" />
              </div>
              <p
                className="text-sm font-semibold text-white/30 mb-1"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {showUnreadOnly ? 'No unread notifications' : 'All clear!'}
              </p>
              <p className="text-xs text-white/15 mb-4">
                {showUnreadOnly
                  ? 'All notifications have been read'
                  : 'No notifications in this category'}
              </p>
              <button
                onClick={resetAll}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs
                  text-violet-400 border border-violet-500/20 bg-violet-500/[0.06]
                  hover:bg-violet-500/[0.12] transition-all duration-200"
              >
                <RefreshCw className="w-3 h-3" />
                Reset demo
              </button>
            </div>
          ) : (
            filtered.map((notif) => (
              <NotificationItem
                key={notif.id}
                notif={notif}
                onMarkRead={markRead}
                onRemove={removeOne}
              />
            ))
          )}
        </div>

        {/* ── Footer ───────────────────────────────────────── */}
        <div
          className="px-4 py-3 flex items-center justify-between"
          style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}
        >
          <span className="text-[10px] text-white/20 font-mono">
            {filtered.length} notification{filtered.length !== 1 ? 's' : ''}
          </span>

          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-[10px] text-violet-400/70 hover:text-violet-400
                  transition-colors font-mono"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="text-[10px] text-white/20 hover:text-white/40
                transition-colors font-mono"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// ============================================================
// Single Notification Item Component
// ============================================================
function NotificationItem({ notif, onMarkRead, onRemove }) {
  const [hovered, setHovered] = useState(false)
  const colors = CATEGORY_COLORS[notif.category] || {}

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onMarkRead(notif.id)}
      className={clsx(
        'group relative flex items-start gap-3 px-4 py-3 cursor-pointer transition-all duration-200',
        'border-b last:border-b-0',
        !notif.read
          ? 'bg-violet-500/[0.03]'
          : 'bg-transparent',
        hovered && !notif.read && 'bg-violet-500/[0.06]',
        hovered && notif.read && 'bg-white/[0.02]',
      )}
      style={{ borderColor: 'rgba(255,255,255,0.04)' }}
    >
      {/* Unread left bar */}
      {!notif.read && (
        <div
          className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r-full"
          style={{ background: notif.color }}
        />
      )}

      {/* Icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 transition-transform duration-200"
        style={{
          background: `${notif.color}15`,
          border: `1px solid ${notif.color}25`,
          transform: hovered ? 'scale(1.08)' : 'scale(1)',
        }}
      >
        <DynamicIcon
          name={notif.icon}
          size={16}
          style={{ color: notif.color }}
          strokeWidth={2}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Title row */}
        <div className="flex items-center gap-2 mb-0.5">
          <p
            className={clsx(
              'text-xs font-semibold truncate',
              notif.read ? 'text-white/60' : 'text-white/90'
            )}
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {notif.title}
          </p>

          {/* Unread dot */}
          {!notif.read && (
            <div
              className="w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse"
              style={{ background: notif.color }}
            />
          )}
        </div>

        {/* Message */}
        <p className="text-[11px] text-white/35 leading-relaxed line-clamp-2 mb-1.5">
          {notif.message}
        </p>

        {/* Bottom row: time + category + action */}
        <div className="flex items-center gap-2">
          {/* Time */}
          <span className="text-[10px] text-white/20 font-mono">
            {formatDistanceToNow(notif.time, { addSuffix: true })}
          </span>

          {/* Category pill */}
          {colors.text && (
            <span
              className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider"
              style={{
                background: colors.bg,
                color: colors.text,
                border: `1px solid ${colors.border}`,
              }}
            >
              {notif.category}
            </span>
          )}

          {/* Action link */}
          {notif.actionLabel && hovered && (
            <button
              onClick={(e) => { e.stopPropagation(); onMarkRead(notif.id) }}
              className="text-[10px] font-semibold transition-colors ml-auto"
              style={{ color: notif.color, fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {notif.actionLabel} →
            </button>
          )}
        </div>
      </div>

      {/* Remove button */}
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(notif.id) }}
        className={clsx(
          'p-1 rounded-lg text-white/15 hover:text-rose-400 hover:bg-rose-500/10',
          'transition-all duration-200 flex-shrink-0 mt-0.5',
          hovered ? 'opacity-100' : 'opacity-0'
        )}
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  )
}