import { useEffect } from 'react'
import useNotificationStore from '../store/notificationStore'

export default function useKeyboard() {
  const {
    setCommandOpen, commandOpen,
    setSearchOpen,  searchOpen,
    markAllRead,    fetchNotifications,
    toggleSelectMode,
  } = useNotificationStore()

  useEffect(() => {
    const handler = (e) => {
      const ctrl = e.ctrlKey || e.metaKey

      // Ctrl+K → Command palette
      if (ctrl && e.key === 'k') {
        e.preventDefault()
        setCommandOpen(!commandOpen)
      }
      // Ctrl+/ → Search
      if (ctrl && e.key === '/') {
        e.preventDefault()
        setSearchOpen(!searchOpen)
      }
      // Ctrl+Shift+R → Mark all read
      if (ctrl && e.shiftKey && e.key === 'R') {
        e.preventDefault()
        markAllRead()
      }
      // Ctrl+B → Bulk select
      if (ctrl && e.key === 'b') {
        e.preventDefault()
        toggleSelectMode()
      }
      // F5 → Refresh
      if (e.key === 'F5') {
        e.preventDefault()
        fetchNotifications(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [commandOpen, searchOpen])
}