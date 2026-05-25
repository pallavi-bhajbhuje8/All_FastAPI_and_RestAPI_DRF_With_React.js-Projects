import React from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Heart, MessageCircle, UserPlus, AtSign, Bell } from 'lucide-react'
import { useNotificationStore } from '../../store/notificationStore'
import Avatar from '../ui/Avatar'

const icons = {
  like: { icon: Heart, color: 'var(--ember)' },
  comment: { icon: MessageCircle, color: 'var(--plasma)' },
  follow: { icon: UserPlus, color: 'var(--neon)' },
  mention: { icon: AtSign, color: 'var(--accent-glow)' },
  message: { icon: MessageCircle, color: 'var(--gold)' },
  system: { icon: Bell, color: 'var(--text-secondary)' },
}

export default function NotificationItem({ notification }) {
  const { markRead } = useNotificationStore()
  const config = icons[notification.notification_type] || icons.system
  const Icon = config.icon

  return (
    <div onClick={() => !notification.is_read && markRead(notification.id)}
      className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-white/3 relative"
      style={{ background: notification.is_read ? 'transparent' : 'rgba(124,92,252,0.04)' }}>
      {!notification.is_read && (
        <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full"
          style={{ background: 'var(--accent)' }} />
      )}
      <div className="relative flex-shrink-0">
        {notification.sender ? <Avatar user={notification.sender} size={36} /> : (
          <div className="w-9 h-9 rounded-full flex items-center justify-center"
            style={{ background: 'var(--elevated)' }}>
            <Icon size={16} style={{ color: config.color }} />
          </div>
        )}
        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
          style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}>
          <Icon size={10} style={{ color: config.color }} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-text-primary leading-snug">{notification.message}</p>
        <p className="text-xs text-text-secondary mt-0.5">
          {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
        </p>
      </div>
    </div>
  )
}