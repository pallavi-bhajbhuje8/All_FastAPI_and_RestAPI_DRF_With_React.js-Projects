import React from 'react'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import Avatar from '../ui/Avatar'

export default function MessageBubble({ message, isOwn, showAvatar }) {
  if (message.is_deleted) {
    return (
      <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-1`}>
        <span className="text-xs italic text-text-secondary px-4 py-2 rounded-2xl"
          style={{ background: 'var(--elevated)' }}>This message was deleted</span>
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className={`flex items-end gap-2 mb-1 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isOwn && (
        <div className="w-7 flex-shrink-0">
          {showAvatar && <Avatar user={message.sender} size={28} />}
        </div>
      )}
      <div className={`max-w-[75%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className="relative group px-4 py-2.5 rounded-2xl text-sm"
          style={{
            background: isOwn ? 'linear-gradient(135deg, var(--accent), #5b3dd6)' : 'var(--elevated)',
            border: isOwn ? 'none' : '1px solid var(--border)',
            borderBottomRightRadius: isOwn ? '4px' : '18px',
            borderBottomLeftRadius: isOwn ? '18px' : '4px',
            color: isOwn ? 'white' : 'var(--text-primary)',
          }}>
          {message.reply_to_data && (
            <div className="mb-2 px-3 py-1.5 rounded-lg text-xs opacity-70 border-l-2" style={{ borderColor: 'rgba(255,255,255,0.4)', background: 'rgba(0,0,0,0.2)' }}>
              <p className="font-semibold">{message.reply_to_data.sender}</p>
              <p className="truncate">{message.reply_to_data.content}</p>
            </div>
          )}
          <p className="leading-relaxed break-words">{message.content}</p>
          {message.file && (
            <img src={message.file} alt="attachment" className="mt-2 rounded-xl max-w-full" />
          )}
        </div>
        <p className="text-xs text-text-secondary mt-1 px-1">
          {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
          {message.is_edited && ' · edited'}
        </p>
      </div>
    </motion.div>
  )
}