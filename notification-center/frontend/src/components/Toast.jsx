import { useEffect, useState } from 'react'
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle, Zap } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const TOAST_CONFIG = {
  success: {
    icon: CheckCircle2,
    color: '#00e5a0',
    bg: 'rgba(0, 229, 160, 0.08)',
    border: 'rgba(0, 229, 160, 0.2)',
    label: 'Success',
  },
  error: {
    icon: AlertCircle,
    color: '#ff4d6d',
    bg: 'rgba(255, 77, 109, 0.08)',
    border: 'rgba(255, 77, 109, 0.2)',
    label: 'Error',
  },
  info: {
    icon: Info,
    color: '#00d4ff',
    bg: 'rgba(0, 212, 255, 0.08)',
    border: 'rgba(0, 212, 255, 0.2)',
    label: 'Info',
  },
  warning: {
    icon: AlertTriangle,
    color: '#ffb547',
    bg: 'rgba(255, 181, 71, 0.08)',
    border: 'rgba(255, 181, 71, 0.2)',
    label: 'Warning',
  },
}

function Toast({ toast }) {
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const removeToast = useNotificationStore((s) => s.removeToast)

  const config = TOAST_CONFIG[toast.type] || TOAST_CONFIG.info
  const Icon = config.icon

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    const leaveTimer = setTimeout(() => {
      setLeaving(true)
      setTimeout(() => removeToast(toast.id), 320)
    }, 4200)
    return () => clearTimeout(leaveTimer)
  }, [])

  const handleClose = () => {
    setLeaving(true)
    setTimeout(() => removeToast(toast.id), 320)
  }

  return (
    <div
      className="relative flex items-start gap-3 p-4 rounded-2xl mb-3 max-w-sm w-full cursor-pointer select-none"
      style={{
        background: config.bg,
        border: `1px solid ${config.border}`,
        backdropFilter: 'blur(20px)',
        boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px ${config.border}`,
        transform: visible && !leaving ? 'translateX(0) scale(1)' : 'translateX(110%) scale(0.95)',
        opacity: visible && !leaving ? 1 : 0,
        transition: leaving
          ? 'transform 0.32s cubic-bezier(0.4, 0, 1, 1), opacity 0.32s ease'
          : 'transform 0.42s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.42s ease',
      }}
      onClick={handleClose}
    >
      {/* Priority dot */}
      {toast.priority === 'critical' && (
        <span
          className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full animate-pulse"
          style={{ background: config.color, boxShadow: `0 0 8px ${config.color}` }}
        />
      )}

      <div
        className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center"
        style={{ background: `${config.color}20` }}
      >
        <Icon size={16} style={{ color: config.color }} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-display font-semibold text-sm text-white">{toast.title}</span>
          <span
            className="text-xs font-mono px-1.5 py-0.5 rounded-md"
            style={{ color: config.color, background: `${config.color}15` }}
          >
            {config.label}
          </span>
        </div>
        <p className="text-xs text-white/50 font-body leading-relaxed line-clamp-2">
          {toast.message}
        </p>
      </div>

      <button
        className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-lg transition-colors"
        style={{ color: 'rgba(255,255,255,0.3)' }}
        onMouseEnter={(e) => (e.target.style.color = 'rgba(255,255,255,0.8)')}
        onMouseLeave={(e) => (e.target.style.color = 'rgba(255,255,255,0.3)')}
        onClick={(e) => {
          e.stopPropagation()
          handleClose()
        }}
      >
        <X size={12} />
      </button>

      {/* Progress bar */}
      <div
        className="absolute bottom-0 left-0 h-0.5 rounded-full"
        style={{
          background: config.color,
          animation: 'shrink 4.2s linear forwards',
          boxShadow: `0 0 6px ${config.color}`,
        }}
      />

      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  )
}

export function ToastContainer() {
  const toasts = useNotificationStore((s) => s.toasts)

  return (
    <div
      className="fixed top-4 right-4 z-[9999] flex flex-col-reverse items-end pointer-events-none"
      style={{ maxWidth: '380px' }}
    >
      <div className="pointer-events-auto w-full">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} />
        ))}
      </div>
    </div>
  )
}