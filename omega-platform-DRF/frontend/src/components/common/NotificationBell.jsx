import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { notificationService } from '../../services/notificationService'
import { useNotifications } from '../../hooks/useNotifications'

export default function NotificationBell() {
  const dispatch = useDispatch()
  const [showDropdown, setShowDropdown] = useState(false)
  const { notifications, unreadCount, refetch } = useNotifications()

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead()
    refetch()
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-gray-400 hover:text-white"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-80 card shadow-lg z-50">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} className="text-sm text-blue-500">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-400">No notifications</div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 border-b ${!n.is_read ? 'bg-blue-500/10' : ''}`}
                >
                  <p className="font-medium">{n.title}</p>
                  <p className="text-sm text-gray-400">{n.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{n.created_at}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}