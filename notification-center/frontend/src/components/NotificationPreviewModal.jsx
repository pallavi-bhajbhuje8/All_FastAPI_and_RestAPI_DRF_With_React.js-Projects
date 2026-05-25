import { useEffect, useRef, useState } from 'react'
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle, Check, Trash2, Share2, Pin, Archive, Clock, Tag, User, Bell, Zap } from 'lucide-react'
import { format } from 'date-fns'
import useNotificationStore from '../store/notificationStore'

const TYPE_CFG = {
  success: { icon: CheckCircle2, color: '#10b981', bg: '#d1fae5', label: 'Success' },
  error:   { icon: AlertCircle,  color: '#f43f5e', bg: '#ffe4e6', label: 'Error'   },
  info:    { icon: Info,         color: '#0ea5e9', bg: '#e0f2fe', label: 'Info'    },
  warning: { icon: AlertTriangle,color: '#f59e0b', bg: '#fef3c7', label: 'Warning' },
}
const PRI_CFG = {
  low:      { color: '#8f8fa8', bg: '#f8f8fc' },
  medium:   { color: '#0ea5e9', bg: '#e0f2fe' },
  high:     { color: '#f59e0b', bg: '#fef3c7' },
  critical: { color: '#f43f5e', bg: '#ffe4e6' },
}
const SRC  = { system:'⚙️', user:'👤', payment:'💳', security:'🔐', deployment:'🚀', message:'💬', api:'🔌', scheduler:'⏰', simulator:'🧪', fab:'⚡' }
const EMOJIS = ['👍','❤️','😮','😂','😢','🔥','✅','⚠️']

export default function NotificationPreviewModal({ notification, onClose }) {
  const ref     = useRef(null)
  const [vis,   setVis]   = useState(false)
  const [react, setReact] = useState({})
  const [copied,setCopied]= useState(false)

  const { markAsRead, deleteNotification, togglePin, toggleArchive, pinnedIds } = useNotificationStore()
  const cfg    = TYPE_CFG[notification?.type] || TYPE_CFG.info
  const priCfg = PRI_CFG[notification?.priority]  || PRI_CFG.medium
  const Icon   = cfg.icon
  const pinned = pinnedIds?.has(notification?.id)

  useEffect(() => {
    requestAnimationFrame(() => setVis(true))
    const h = (e) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const close = () => { setVis(false); setTimeout(onClose, 280) }

  if (!notification) return null

  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(15,15,20,0.5)', backdropFilter: 'blur(8px)', opacity: vis ? 1 : 0, transition: 'opacity 0.28s ease' }}
      onClick={(e) => e.target === ref.current && close()}
    >
      <div
        className="w-full max-w-lg relative overflow-hidden"
        style={{
          background:   'white',
          borderRadius: 28,
          boxShadow:    '0 32px 80px rgba(108,71,255,0.2)',
          border:       `2px solid ${cfg.color}25`,
          transform:    vis ? 'scale(1) translateY(0)' : 'scale(0.92) translateY(20px)',
          transition:   'transform 0.28s cubic-bezier(0.16,1,0.3,1)',
        }}
      >
        {/* Color bar */}
        <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}80)` }} />

        {/* Header */}
        <div className="px-6 pt-5 pb-4" style={{ borderBottom: '1px solid #f0f0f7' }}>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: cfg.bg }}>
              {SRC[notification.source] || '📌'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h2 className="font-body text-lg" style={{ color: '#1a1a24', fontWeight: 700 }}>{notification.title}</h2>
                {pinned && <span className="badge badge-violet"><Pin size={9} /> Pinned</span>}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="badge" style={{ background: cfg.bg,    color: cfg.color }}><Icon size={9} /> {cfg.label}</span>
                <span className="badge" style={{ background: priCfg.bg, color: priCfg.color }}><Zap size={9} /> {notification.priority}</span>
                <span className="badge" style={{ background: '#f8f8fc', color: '#8f8fa8' }}>#{notification.id}</span>
              </div>
            </div>
            <button onClick={close} className="btn btn-ghost p-2 flex-shrink-0"><X size={17} style={{ color: '#8f8fa8' }} /></button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <div className="p-4 rounded-2xl" style={{ background: '#f8f8fc', border: '1px solid #f0f0f7' }}>
            <p className="text-sm leading-relaxed" style={{ color: '#4a4a60' }}>{notification.message}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Clock, label: 'Received', value: format(new Date(notification.created_at), 'MMM d, yyyy HH:mm') },
              { icon: User,  label: 'User',     value: notification.user_id },
              { icon: Tag,   label: 'Source',   value: notification.source || 'system' },
              { icon: Bell,  label: 'Status',   value: notification.read_status ? 'Read' : 'Unread' },
            ].map(({ icon: MI, label, value }) => (
              <div key={label} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#f8f8fc', border: '1px solid #f0f0f7' }}>
                <MI size={13} style={{ color: '#b4b4c8', flexShrink: 0 }} />
                <div className="min-w-0">
                  <div className="text-xs font-mono" style={{ color: '#b4b4c8' }}>{label}</div>
                  <div className="text-xs font-600 truncate" style={{ color: '#4a4a60', fontWeight: 600 }}>{value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Reactions */}
          <div>
            <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: '#b4b4c8' }}>React</p>
            <div className="flex flex-wrap gap-1.5">
              {EMOJIS.map((e) => (
                <button key={e} onClick={() => setReact((p) => ({ ...p, [e]: p[e] ? 0 : 1 }))}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-sm transition-all"
                  style={{ background: react[e] ? '#ede9ff' : '#f8f8fc', border: `1.5px solid ${react[e] ? 'rgba(108,71,255,0.3)' : '#e8e8f0'}`, transform: react[e] ? 'scale(1.1)' : 'scale(1)' }}>
                  {e}
                  {react[e] > 0 && <span className="text-xs font-mono" style={{ color: '#6c47ff', fontWeight: 700 }}>{react[e]}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 flex items-center justify-between gap-3 flex-wrap" style={{ borderTop: '1px solid #f0f0f7', background: '#fafafa' }}>
          <div className="flex items-center gap-2">
            {!notification.read_status && (
              <button onClick={() => { markAsRead(notification.id); close() }} className="btn btn-success text-xs"><Check size={13} /> Mark Read</button>
            )}
            <button onClick={() => togglePin(notification.id)} className="btn btn-outline text-xs" style={{ color: pinned ? '#6c47ff' : '#6b6b85' }}>
              <Pin size={13} /> {pinned ? 'Unpin' : 'Pin'}
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { navigator.clipboard.writeText(`${notification.title}: ${notification.message}`); setCopied(true); setTimeout(() => setCopied(false), 2000) }}
              className="btn btn-outline text-xs" style={{ color: copied ? '#10b981' : '#6b6b85' }}>
              <Share2 size={13} /> {copied ? 'Copied!' : 'Copy'}
            </button>
            <button onClick={() => { deleteNotification(notification.id); close() }} className="btn btn-danger text-xs">
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}