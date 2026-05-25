import { useState, useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Check, Trash2, ExternalLink, Pin, Archive, CheckCircle2, AlertCircle, Info, AlertTriangle, Zap, MoreHorizontal } from 'lucide-react'
import useNotificationStore from '../store/notificationStore'

const TYPE_CFG = {
  success: { icon: CheckCircle2, color: '#10b981', bg: '#d1fae5', label: 'Success' },
  error:   { icon: AlertCircle,  color: '#f43f5e', bg: '#ffe4e6', label: 'Error'   },
  info:    { icon: Info,         color: '#0ea5e9', bg: '#e0f2fe', label: 'Info'    },
  warning: { icon: AlertTriangle,color: '#f59e0b', bg: '#fef3c7', label: 'Warning' },
}

const PRI_CFG = {
  low:      { color: '#8f8fa8', label: 'Low'  },
  medium:   { color: '#0ea5e9', label: 'Med'  },
  high:     { color: '#f59e0b', label: 'High' },
  critical: { color: '#f43f5e', label: '!!!', pulse: true },
}

const SRC_EMOJI = { system:'⚙️', user:'👤', payment:'💳', security:'🔐', deployment:'🚀', message:'💬', api:'🔌', scheduler:'⏰' }

export default function NotificationItem({ notification: n, index, viewMode = 'list' }) {
  const [hovered, setHovered] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { markAsRead, deleteNotification, togglePin, toggleArchive, pinnedIds, selectedIds, isSelectMode, toggleSelect, autoMarkReadDelay } = useNotificationStore()

  const typeCfg = TYPE_CFG[n.type] || TYPE_CFG.info
  const priCfg  = PRI_CFG[n.priority]  || PRI_CFG.medium
  const Icon     = typeCfg.icon
  const pinned   = pinnedIds.has(n.id)
  const selected = selectedIds.has(n.id)

  // Auto mark read
  useEffect(() => {
    if (!n.read_status && autoMarkReadDelay > 0 && hovered) {
      const t = setTimeout(() => markAsRead(n.id), autoMarkReadDelay)
      return () => clearTimeout(t)
    }
  }, [hovered, n.read_status, autoMarkReadDelay])

  if (viewMode === 'compact') {
    return (
      <div
        onClick={() => isSelectMode ? toggleSelect(n.id) : (!n.read_status && markAsRead(n.id))}
        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all cursor-pointer ${selected ? 'selected' : ''} notif-item ${!n.read_status ? 'unread' : ''}`}
        style={{ animationDelay: `${index * 20}ms`, animation: 'fadeUp 0.3s ease both' }}
      >
        {isSelectMode && <input type="checkbox" className="checkbox-violet" checked={selected} onChange={() => toggleSelect(n.id)} />}
        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: !n.read_status ? typeCfg.color : '#d4d4e0' }} />
        <Icon size={13} style={{ color: typeCfg.color, flexShrink: 0 }} />
        <span className="flex-1 text-xs font-600 truncate" style={{ color: '#1a1a24', fontWeight: n.read_status ? 500 : 700 }}>{n.title}</span>
        <span className="text-xs font-mono flex-shrink-0" style={{ color: '#b4b4c8' }}>
          {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
        </span>
      </div>
    )
  }

  return (
    <div
      className={`notif-item ${!n.read_status ? 'unread' : ''} ${selected ? 'selected' : ''}`}
      style={{ animationDelay: `${index * 30}ms`, animation: 'fadeUp 0.4s cubic-bezier(0.16,1,0.3,1) both' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setMenuOpen(false) }}
      onClick={() => isSelectMode ? toggleSelect(n.id) : (!n.read_status && markAsRead(n.id))}
    >
      {/* Unread stripe */}
      {!n.read_status && (
        <div className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full" style={{ background: typeCfg.color, boxShadow: `0 0 6px ${typeCfg.color}60` }} />
      )}

      {/* Checkbox */}
      {isSelectMode && (
        <div className="flex-shrink-0 flex items-center">
          <input type="checkbox" className="checkbox-violet" checked={selected} onChange={() => toggleSelect(n.id)} onClick={(e) => e.stopPropagation()} />
        </div>
      )}

      {/* Icon */}
      <div className="flex-shrink-0 relative">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-lg" style={{ background: typeCfg.bg, border: '2px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          {SRC_EMOJI[n.source] || '📌'}
        </div>
        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'white', border: `2px solid ${typeCfg.color}`, boxShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
          <Icon size={9} style={{ color: typeCfg.color }} />
        </div>
        {pinned && (
          <div className="absolute -top-1 -left-1 w-4 h-4 rounded-full flex items-center justify-center" style={{ background: '#6c47ff' }}>
            <Pin size={8} className="text-white" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-body text-sm leading-tight" style={{ color: '#1a1a24', fontWeight: n.read_status ? 500 : 700 }}>
              {n.title}
            </span>
            <span className={`badge ${priCfg.pulse ? 'animate-pulse' : ''}`}
              style={{ background: `${priCfg.color}15`, color: priCfg.color }}>
              {priCfg.pulse && <Zap size={8} />}
              {priCfg.label}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 flex-shrink-0 transition-opacity" style={{ opacity: hovered ? 1 : 0 }}>
            {!n.read_status && (
              <button onClick={(e) => { e.stopPropagation(); markAsRead(n.id) }}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors tooltip"
                data-tip="Mark read"
                style={{ background: '#d1fae5' }}>
                <Check size={12} style={{ color: '#10b981' }} />
              </button>
            )}
            <button onClick={(e) => { e.stopPropagation(); togglePin(n.id) }}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors tooltip"
              data-tip={pinned ? 'Unpin' : 'Pin'}
              style={{ background: pinned ? '#ede9ff' : '#f0f0f7' }}>
              <Pin size={12} style={{ color: pinned ? '#6c47ff' : '#8f8fa8' }} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); toggleArchive(n.id) }}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors tooltip"
              data-tip="Archive"
              style={{ background: '#f0f0f7' }}>
              <Archive size={12} style={{ color: '#8f8fa8' }} />
            </button>
            {n.action_url && (
              <a href={n.action_url} target="_blank" rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{ background: '#e0f2fe' }}>
                <ExternalLink size={12} style={{ color: '#0ea5e9' }} />
              </a>
            )}
            <button onClick={(e) => { e.stopPropagation(); deleteNotification(n.id) }}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors tooltip"
              data-tip="Delete"
              style={{ background: '#ffe4e6' }}>
              <Trash2 size={12} style={{ color: '#f43f5e' }} />
            </button>
          </div>
        </div>

        <p className="text-xs leading-relaxed mb-2" style={{ color: '#6b6b85' }}>{n.message}</p>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="badge" style={{ background: typeCfg.bg, color: typeCfg.color }}>
            <Icon size={8} /> {typeCfg.label}
          </span>
          <span className="text-xs font-mono" style={{ color: '#b4b4c8' }}>
            {SRC_EMOJI[n.source]} {n.source}
          </span>
          <span className="text-xs font-mono ml-auto" style={{ color: '#b4b4c8' }}>
            {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
          </span>
          {!n.read_status && (
            <span className="w-2 h-2 rounded-full" style={{ background: typeCfg.color, boxShadow: `0 0 4px ${typeCfg.color}` }} />
          )}
        </div>
      </div>
    </div>
  )
}