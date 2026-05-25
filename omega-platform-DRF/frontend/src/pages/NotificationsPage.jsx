import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { notificationService } from '../services/notificationService'
import toast from 'react-hot-toast'

export default function NotificationCenterPage() {
  const [notifications, setNotifications] = useState([])
  const [filter, setFilter] = useState('all') // all, unread, mentions, tasks
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchNotifications()
    
    // Poll for new notifications every 10 seconds
    const interval = setInterval(fetchNotifications, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.getNotifications()
      setNotifications(data.results || mockNotifications)
      setLoading(false)
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
      setNotifications(mockNotifications)
      setLoading(false)
    }
  }

  const mockNotifications = [
    {
      id: 1,
      type: 'task_assigned',
      title: 'New task assigned',
      message: 'You have been assigned to "Update landing page design"',
      time: '2 minutes ago',
      read: false,
      avatar: 'JD',
      color: 'from-blue-500 to-cyan-500',
      actionUrl: '/board/123'
    },
    {
      id: 2,
      type: 'comment',
      title: 'New comment',
      message: 'Jane Smith commented on "API Integration"',
      time: '15 minutes ago',
      read: false,
      avatar: 'JS',
      color: 'from-purple-500 to-pink-500',
      actionUrl: '/task/456'
    },
    {
      id: 3,
      type: 'mention',
      title: 'You were mentioned',
      message: 'Mike Wilson mentioned you in "Project Planning"',
      time: '1 hour ago',
      read: true,
      avatar: 'MW',
      color: 'from-green-500 to-emerald-500',
      actionUrl: '/task/789'
    },
    {
      id: 4,
      type: 'task_completed',
      title: 'Task completed',
      message: 'Sarah Lee completed "Bug Fix #123"',
      time: '3 hours ago',
      read: true,
      avatar: 'SL',
      color: 'from-orange-500 to-red-500',
      actionUrl: '/task/321'
    },
    {
      id: 5,
      type: 'deadline',
      title: 'Deadline approaching',
      message: 'Project "Website Redesign" is due in 2 days',
      time: '5 hours ago',
      read: true,
      avatar: '⏰',
      color: 'from-yellow-500 to-orange-500',
      actionUrl: '/project/111'
    },
  ]

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id)
      setNotifications(notifications.map(n => 
        n.id === id ? {...n, read: true} : n
      ))
      toast.success('Marked as read')
    } catch (error) {
      toast.error('Failed to mark as read')
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead()
      setNotifications(notifications.map(n => ({...n, read: true})))
      toast.success('All notifications marked as read')
    } catch (error) {
      toast.error('Failed to mark all as read')
    }
  }

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'all') return true
    if (filter === 'unread') return !n.read
    if (filter === 'mentions') return n.type === 'mention'
    if (filter === 'tasks') return n.type === 'task_assigned' || n.type === 'task_completed'
    return true
  })

  const unreadCount = notifications.filter(n => !n.read).length

  const getIcon = (type) => {
    const icons = {
      task_assigned: '✅',
      task_completed: '🎉',
      comment: '💬',
      mention: '@',
      deadline: '⏰',
      project_invite: '📨'
    }
    return icons[type] || '📌'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold text-white mb-2 bg-gradient-to-r from-blue-400 to-purple-600 bg-clip-text text-transparent">
                Notifications
              </h1>
              <p className="text-gray-400 text-lg">
                {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllAsRead}
                className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all"
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 bg-gray-900 border border-gray-800 rounded-xl p-1">
            {[
              { id: 'all', label: 'All', count: notifications.length },
              { id: 'unread', label: 'Unread', count: unreadCount },
              { id: 'mentions', label: 'Mentions', count: notifications.filter(n => n.type === 'mention').length },
              { id: 'tasks', label: 'Tasks', count: notifications.filter(n => n.type === 'task_assigned' || n.type === 'task_completed').length },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
                  filter === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                    filter === tab.id ? 'bg-blue-500' : 'bg-gray-700'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-400">Loading notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center text-5xl mx-auto mb-6">
              🔔
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">No notifications</h2>
            <p className="text-gray-400">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filteredNotifications.map((notification, idx) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`group bg-gray-900 border rounded-2xl p-6 transition-all hover:border-gray-700 cursor-pointer ${
                    !notification.read 
                      ? 'border-blue-500 bg-blue-500/5 hover:bg-blue-500/10' 
                      : 'border-gray-800'
                  }`}
                  onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${notification.color} rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0 text-xl`}>
                      {typeof notification.avatar === 'string' && notification.avatar.length <= 2 
                        ? notification.avatar 
                        : getIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <h3 className="text-white font-semibold mb-1 flex items-center gap-2">
                            {notification.title}
                            {!notification.read && (
                              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                            )}
                          </h3>
                          <p className="text-gray-400">{notification.message}</p>
                        </div>
                        <span className="text-sm text-gray-500 whitespace-nowrap">{notification.time}</span>
                      </div>
                      
                      <div className="flex items-center gap-3 mt-4">
                        {notification.actionUrl && (
                          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                            View
                          </button>
                        )}
                        {!notification.read && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation()
                              handleMarkAsRead(notification.id)
                            }}
                            className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors"
                          >
                            Mark as read
                          </button>
                        )}
                        <button className="text-gray-400 hover:text-white transition-colors">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}