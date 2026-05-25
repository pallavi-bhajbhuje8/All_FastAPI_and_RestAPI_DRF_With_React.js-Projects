import { useEffect } from 'react'
import useNotificationStore from '../store/notificationStore'

export function useNotifications() {
  const store = useNotificationStore()

  useEffect(() => {
    store.fetchNotifications(true)
    store.fetchStats()
  }, [])

  return store
}