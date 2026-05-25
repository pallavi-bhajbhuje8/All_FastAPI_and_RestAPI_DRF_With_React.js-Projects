import { useEffect, useState } from 'react'
import { notificationService } from '../services/notificationService'
import { useSelector } from 'react-redux'

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const { isAuthenticated } = useSelector((state) => state.auth)

  const fetchNotifications = async () => {
    if (!isAuthenticated) {
      setLoading(false)
      return
    }
    
    try {
      const data = await notificationService.getNotifications()
      setNotifications(data.results || [])
    } catch (e) {
      console.error('Failed to fetch notifications:', e)
    } finally {
      setLoading(false)
    }
  }

  const fetchUnreadCount = async () => {
    if (!isAuthenticated) return
    
    try {
      const data = await notificationService.getUnreadCount()
      setUnreadCount(data.count || 0)
    } catch (e) {
      console.error('Failed to fetch unread count:', e)
      setUnreadCount(0)
    }
  }

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications()
      fetchUnreadCount()
      
      // Poll every 30 seconds
      const interval = setInterval(() => {
        fetchUnreadCount()
      }, 30000)

      return () => clearInterval(interval)
    } else {
      setNotifications([])
      setUnreadCount(0)
      setLoading(false)
    }
  }, [isAuthenticated])

  return { 
    notifications, 
    unreadCount, 
    loading, 
    refetch: fetchNotifications,
    refetchCount: fetchUnreadCount
  }
}