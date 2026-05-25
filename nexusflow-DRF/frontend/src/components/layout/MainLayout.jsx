import React, { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import RightPanel from './RightPanel'
import { useNotifications } from '../../hooks/useNotifications'
import { useWebSocket } from '../../hooks/useWebSocket'
import { useAuthStore } from '../../store/authStore'
import { wsManager } from '../../websocket/wsManager'

export default function MainLayout() {
  const { isAuthenticated, logout } = useAuthStore()

  // Notifications (handles its own WS internally)
  useNotifications()

  // Online status socket
  useWebSocket(
    'status',
    isAuthenticated ? 'status/' : null,
    (data) => {
      // Handle status updates (e.g. update online users list)
      if (data.type === 'user_status') {
        // Could update a store here
      }
    }
  )

  // Clean up all sockets on logout
  useEffect(() => {
    return () => {
      // When MainLayout unmounts (user logs out), close everything
      wsManager.disconnectAll()
    }
  }, [])

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--void)' }}>
      <div className="mesh-bg" />

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full z-40 hidden lg:block">
        <Sidebar />
      </aside>

      {/* Main content — pushed right by sidebar width */}
      <main
        className="flex-1 min-h-screen"
        style={{ marginLeft: '260px', marginRight: '0' }}
      >
        {/* On XL screens, also add right margin for right panel */}
        <div
          className="max-w-2xl mx-auto px-4 py-6"
          style={{ marginRight: 'auto' }}
        >
          <Outlet />
        </div>
      </main>

      {/* Right panel */}
      <aside className="fixed right-0 top-0 h-full z-40 w-[340px] hidden xl:block">
        <RightPanel />
      </aside>
    </div>
  )
}