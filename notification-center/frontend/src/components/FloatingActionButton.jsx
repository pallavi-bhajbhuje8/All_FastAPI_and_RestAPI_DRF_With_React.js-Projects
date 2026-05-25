import { useState, useEffect } from 'react'
import {
  Plus, Bell, Send, Clock, Download,
  Search, Command, X, Zap, RefreshCw,
} from 'lucide-react'
import useNotificationStore from '../store/notificationStore'
import { notificationService } from '../services/api'

const QUICK_ACTIONS = [
  { icon: Bell,     label: 'New Notification', color: '#6c47ff', action: 'new'      },
  { icon: Search,   label: 'Search',           color: '#0ea5e9', action: 'search'   },
  { icon: Command,  label: 'Command Palette',  color: '#10b981', action: 'command'  },
  { icon: Clock,    label: 'Schedule',         color: '#f59e0b', action: 'schedule' },
  { icon: Download, label: 'Export',           color: '#8f8fa8', action: 'export'   },
  { icon: Zap,      label: 'Quick Test',       color: '#f43f5e', action: 'test'     },
]

export default function FloatingActionButton() {
  const {
    setCommandOpen, setSearchOpen,
    setSchedulerOpen, setExportOpen,
    addToast, fetchStats,
  } = useNotificationStore()

  const [open,      setOpen]      = useState(false)
  const [visible,   setVisible]   = useState(false)
  const [hovered,   setHovered]   = useState(null)
  const [sending,   setSending]   = useState(false)

  // Show FAB after scroll
  useEffect(() => {
    const handler = () => setVisible(window.scrollY > 100)
    window.addEventListener('scroll', handler, { passive: true })
    setVisible(true)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const handleAction = async (action) => {
    setOpen(false)
    switch (action) {
      case 'search':   setSearchOpen(true);    break
      case 'command':  setCommandOpen(true);   break
      case 'schedule': setSchedulerOpen(true); break
      case 'export':   setExportOpen(true);    break
      case 'test': {
        setSending(true)
        try {
          await notificationService.createNotification({
            user_id:  'user_1',
            title:    '🧪 Quick Test',
            message:  `FAB test at ${new Date().toLocaleTimeString()}`,
            type:     'info',
            priority: 'medium',
            source:   'fab',
          })
          addToast({ type: 'success', title: 'Test sent!', message: 'Quick notification dispatched' })
          fetchStats()
        } catch (e) {
          addToast({ type: 'error', title: 'Failed', message: e.message })
        }
        setSending(false)
        break
      }
      default: break
    }
  }

  if (!visible) return null

  return (
    <div
      className="fixed bottom-8 right-8 z-50 flex flex-col-reverse items-end gap-3"
      style={{ pointerEvents: 'none' }}
    >
      {/* Action buttons */}
      {open && QUICK_ACTIONS.map(({ icon: Icon, label, color, action }, i) => (
        <div
          key={action}
          className="flex items-center gap-3"
          style={{
            pointerEvents:  'all',
            animation:      `fadeUp 0.3s ease ${i * 40}ms both`,
          }}
        >
          {/* Label */}
          {hovered === action && (
            <div
              className="px-3 py-1.5 rounded-xl text-xs font-mono font-600 whitespace-nowrap animate-fade-in"
              style={{
                background: '#1a1a24',
                color:      'white',
                boxShadow:  '0 4px 12px rgba(0,0,0,0.2)',
                fontWeight: 600,
              }}
            >
              {label}
            </div>
          )}

          {/* Button */}
          <button
            onClick={() => handleAction(action)}
            onMouseEnter={() => setHovered(action)}
            onMouseLeave={() => setHovered(null)}
            className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200"
            style={{
              background: 'white',
              border:     `2px solid ${color}30`,
              boxShadow:  `0 4px 16px ${color}25, 0 2px 6px rgba(0,0,0,0.08)`,
              transform:  hovered === action ? 'scale(1.1)' : 'scale(1)',
            }}
          >
            <Icon size={17} style={{ color }} />
          </button>
        </div>
      ))}

      {/* Main FAB */}
      <button
        onClick={() => setOpen(!open)}
        className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300"
        style={{
          pointerEvents: 'all',
          background:    open ? '#f43f5e' : 'linear-gradient(135deg, #6c47ff, #4f2fe0)',
          boxShadow:     open
            ? '0 8px 24px rgba(244,63,94,0.4)'
            : '0 8px 24px rgba(108,71,255,0.45), 0 4px 8px rgba(0,0,0,0.1)',
          transform:    open ? 'rotate(45deg) scale(1.05)' : 'rotate(0deg) scale(1)',
        }}
      >
        {sending
          ? <RefreshCw size={22} className="text-white animate-spin" />
          : open
            ? <X size={22} className="text-white" />
            : <Plus size={22} className="text-white" />
        }
      </button>
    </div>
  )
}