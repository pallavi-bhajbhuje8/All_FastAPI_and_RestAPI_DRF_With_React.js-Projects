import { useEffect, useState } from 'react'
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle, Zap } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const CFG = {
  success: { icon: CheckCircle2, color: '#10b981', bg: '#f0fdf8', border: '#a7f3d0', label: 'Success' },
  error:   { icon: AlertCircle,  color: '#f43f5e', bg: '#fff1f3', border: '#fecdd3', label: 'Error'   },
  info:    { icon: Info,         color: '#0ea5e9', bg: '#f0f9ff', border: '#bae6fd', label: 'Info'    },
  warning: { icon: AlertTriangle,color: '#f59e0b', bg: '#fffbeb', border: '#fde68a', label: 'Warning' },
}

function Toast({ toast }) {
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const removeToast = useNotificationStore((s) => s.removeToast)
  const cfg = CFG[toast.type] || CFG.info
  const Icon = cfg.icon

  useEffect(() => {
    const f = requestAnimationFrame(() => setVisible(true))
    const t = setTimeout(() => { setLeaving(true); setTimeout(() => removeToast(toast.id), 320) }, 4500)
    return () => { cancelAnimationFrame(f); clearTimeout(t) }
  }, [toast.id])

  const close = () => { setLeaving(true); setTimeout(() => removeToast(toast.id), 320) }

  return (
    <div
      onClick={close}
      className="relative flex items-start gap-3 p-4 rounded-2xl mb-2.5 w-full cursor-pointer overflow-hidden"
      style={{
        background: cfg.bg,
        border: `1.5px solid ${cfg.border}`,
        boxShadow: '0 8px 24px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.04)',
        maxWidth: 360,
        transform: visible && !leaving ? 'translateX(0) scale(1)' : 'translateX(110%) scale(0.95)',
        opacity: visible && !leaving ? 1 : 0,
        transition: leaving
          ? 'transform 0.3s cubic-bezier(0.4,0,1,1), opacity 0.3s ease'
          : 'transform 0.45s cubic-bezier(0.16,1,0.3,1), opacity 0.45s ease',
      }}
    >
      {toast.priority === 'critical' && (
        <span className="absolute top-2 right-2 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: cfg.color }} />
          <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: cfg.color }} />
        </span>
      )}

      <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${cfg.color}18` }}>
        <Icon size={17} style={{ color: cfg.color }} />
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-body font-700 text-sm" style={{ color: '#1a1a24', fontWeight: 700 }}>{toast.title}</span>
          <span className="badge" style={{ background: `${cfg.color}18`, color: cfg.color }}>{cfg.label}</span>
        </div>
        <p className="text-xs leading-relaxed line-clamp-2" style={{ color: '#6b6b85' }}>{toast.message}</p>
      </div>

      <button
        onClick={(e) => { e.stopPropagation(); close() }}
        className="flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center transition-colors"
        style={{ color: '#b4b4c8' }}
        onMouseEnter={(e) => (e.currentTarget.style.color = '#4a4a60')}
        onMouseLeave={(e) => (e.currentTarget.style.color = '#b4b4c8')}
      >
        <X size={13} />
      </button>

      <div className="absolute bottom-0 left-0 h-0.5 rounded-full" style={{ background: cfg.color, animation: 'toastShrink 4.5s linear forwards' }} />
    </div>
  )
}

export function ToastContainer() {
  const toasts = useNotificationStore((s) => s.toasts)
  if (!toasts.length) return null
  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col items-end pointer-events-none" style={{ maxWidth: 370 }}>
      <div className="pointer-events-auto w-full">
        {toasts.map((t) => <Toast key={t.id} toast={t} />)}
      </div>
    </div>
  )
}
export default ToastContainer