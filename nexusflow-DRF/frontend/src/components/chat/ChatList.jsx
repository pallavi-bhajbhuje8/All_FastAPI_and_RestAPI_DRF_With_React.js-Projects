import React, { useEffect } from 'react'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { useChatStore } from '../../store/chatStore'
import { useAuthStore } from '../../store/authStore'
import Avatar from '../ui/Avatar'
import { MessageCircle } from 'lucide-react'

export default function ChatList({ onSelect }) {
  const { conversations, fetchConversations, activeConversation, isLoading } = useChatStore()
  const { user } = useAuthStore()

  useEffect(() => { fetchConversations() }, [])

  const getOtherParticipant = (conv) => {
    return conv.participants?.find((p) => p.id !== user?.id) || conv.participants?.[0]
  }

  if (isLoading && conversations.length === 0) {
    return (
      <div className="p-4 space-y-3">
        {[1,2,3].map((i) => (
          <div key={i} className="flex items-center gap-3 p-3">
            <div className="skeleton w-10 h-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3 w-24 rounded" />
              <div className="skeleton h-3 w-36 rounded" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}>
          <MessageCircle size={28} className="text-text-secondary" />
        </div>
        <p className="text-text-secondary text-sm text-center">No conversations yet</p>
      </div>
    )
  }

  return (
    <div className="overflow-y-auto">
      {conversations.map((conv, i) => {
        const other = getOtherParticipant(conv)
        const isActive = activeConversation?.id === conv.id
        return (
          <motion.div key={conv.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => onSelect(conv)}
            className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-all duration-200"
            style={{ background: isActive ? 'rgba(124,92,252,0.1)' : 'transparent',
              borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent' }}>
            <Avatar user={other} size={42} showOnline={true} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-text-primary truncate">{other?.display_name || other?.username}</p>
                {conv.last_message && (
                  <p className="text-xs text-text-secondary flex-shrink-0 ml-2">
                    {formatDistanceToNow(new Date(conv.last_message.created_at), { addSuffix: false })}
                  </p>
                )}
              </div>
              <p className="text-xs text-text-secondary truncate mt-0.5">
                {conv.last_message?.content || 'No messages yet'}
              </p>
            </div>
            {conv.unread_count > 0 && (
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ background: 'var(--accent)' }}>{conv.unread_count}</span>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}