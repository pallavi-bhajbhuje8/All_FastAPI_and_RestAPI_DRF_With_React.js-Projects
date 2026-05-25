import { useState, useEffect, useRef } from 'react'
import { Bell, Wifi, WifiOff, Loader } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'
import NotificationPanel from './NotificationPanel'

export default function NotificationBell() {
  const [open, setOpen] = useState(false)
  const [badgeAnim, setBadgeAnim] = useState(false)
  const panelRef = useRef(null)
  const bellRef  = useRef(null)
  const { unreadCount, wsConnected, wsReconnecting } = useNotificationStore()

  useEffect(() => {
    if (unreadCount.count > 0) {
      setBadgeAnim(true)
      const t = setTimeout(() => setBadgeAnim(false), 600)
      return () => clearTimeout(t)
    }
  }, [unreadCount.count])

  useEffect(() => {
    const fn = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target) && bellRef.current && !bellRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', fn)
    return () => document.removeEventListener('mousedown', fn)
  }, [])

  const ws = wsReconnecting ? 'reconnecting' : wsConnected ? 'connected' : 'disconnected'
  const wsColor = { connected: '#10b981', reconnecting: '#f59e0b', disconnected: '#f43f5e' }[ws]

  return (
    <div className="relative">
      <button ref={bellRef} onClick={() => setOpen(p => !p)}
        className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200"
        style={{
          background: open ? '#ede9ff' : 'white',
          border: open ? '1.5px solid rgba(108,71,255,0.3)' : '1.5px solid #e8e8f0',
          boxShadow: open ? '0 0 0 3px rgba(108,71,255,0.1), 0 4px 12px rgba(108,71,255,0.15)' : '0 2px 6px rgba(0,0,0,0.06)',
        }}>
        <Bell size={17} style={{ color: open ? '#6c47ff' : '#4a4a60' }} />

        {unreadCount.count > 0 && (
          <span
            className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-white"
            style={{
              background: 'linear-gradient(135deg, #6c47ff, #4f2fe0)',
              fontSize: 10, fontWeight: 700, fontFamily: 'Fira Code, monospace',
              boxShadow: '0 2px 8px rgba(108,71,255,0.5)',
              animation: badgeAnim ? 'bounceBadge 0.5s ease both' : 'none',
            }}>
            {unreadCount.display}
          </span>
        )}

        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white"
          style={{ background: wsColor, animation: ws !== 'disconnected' ? 'pulse 2s ease-in-out infinite' : 'none' }} />
      </button>

      {open && (
        <div ref={panelRef}
          className="absolute top-13 right-0 overflow-hidden z-50 animate-scale-in"
          style={{
            top: 48,
            width: 460,
            height: 580,
            background: 'white',
            borderRadius: 24,
            boxShadow: '0 24px 80px rgba(108,71,255,0.15), 0 8px 24px rgba(0,0,0,0.08)',
            border: '1.5px solid rgba(108,71,255,0.12)',
            transformOrigin: 'top right',
            display: 'flex',
            flexDirection: 'column',
          }}>
          <NotificationPanel />
        </div>
      )}
    </div>
  )
}