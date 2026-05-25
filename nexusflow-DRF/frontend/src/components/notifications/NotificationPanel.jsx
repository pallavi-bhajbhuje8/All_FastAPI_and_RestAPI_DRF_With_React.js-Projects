import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, Check, X } from 'lucide-react'
import { useNotificationStore } from '../../store/notificationStore'
import NotificationItem from './NotificationItem'

export default function NotificationPanel() {
  const { notifications, markAllRead, unreadCount, toggleOpen } = useNotificationStore()

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: -20, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -20, scale: 0.95 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed left-[270px] top-6 z-50 w-[340px] glass-strong neon-border rounded-2xl overflow-hidden shadow-2xl"
        style={{ maxHeight: '80vh' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-accent-glow" />
            <span className="font-display font-semibold text-text-primary">Notifications</span>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold text-white"
                style={{ background: 'var(--ember)' }}>{unreadCount}</span>
            )}
          </div>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button onClick={markAllRead}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all">
                <Check size={12} />All read
              </button>
            )}
            <button onClick={toggleOpen}
              className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all">
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Notifications list */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(80vh - 60px)' }}>
          {notifications.length === 0 ? (
            <div className="py-12 text-center">
              <div className="text-4xl mb-3">🔔</div>
              <p className="text-text-secondary text-sm">All caught up!</p>
            </div>
          ) : (
            <div>
              {notifications.map((n, i) => (
                <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}>
                  <NotificationItem notification={n} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}