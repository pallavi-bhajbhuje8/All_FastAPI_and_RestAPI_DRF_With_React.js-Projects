import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Smile, Paperclip, Phone, Video, MoreHorizontal } from 'lucide-react'
import { useChatStore } from '../../store/chatStore'
import { useAuthStore } from '../../store/authStore'
import { useWebSocket } from '../../hooks/useWebSocket'
import MessageBubble from './MessageBubble'
import Avatar from '../ui/Avatar'

export default function ChatWindow({ conversation }) {
  const { user } = useAuthStore()
  const { messages, fetchMessages, addMessage, setTyping, getTypingForConversation } = useChatStore()
  const [input, setInput] = useState('')
  const [isTyping, setIsTypingLocal] = useState(false)
  const messagesEndRef = useRef(null)
  const typingTimerRef = useRef(null)

  const convMessages = messages[conversation.id] || []
  const typingUsers = getTypingForConversation(conversation.id).filter((t) => t.userId !== user?.id)

  const other = conversation.participants?.find((p) => p.id !== user?.id) || conversation.participants?.[0]

  const { send } = useWebSocket(
    `chat-${conversation.id}`,
    `chat/${conversation.id}/`,
    (data) => {
      if (data.type === 'message') addMessage(conversation.id, data.message)
      if (data.type === 'typing_indicator') {
        setTyping(conversation.id, data.user_id, data.username, data.is_typing)
      }
    }
  )

  useEffect(() => { fetchMessages(conversation.id) }, [conversation.id])
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [convMessages])

  const handleInputChange = (e) => {
    setInput(e.target.value)
    if (!isTyping) {
      setIsTypingLocal(true)
      send({ type: 'typing', is_typing: true })
    }
    clearTimeout(typingTimerRef.current)
    typingTimerRef.current = setTimeout(() => {
      setIsTypingLocal(false)
      send({ type: 'typing', is_typing: false })
    }, 1500)
  }

  const handleSend = () => {
    if (!input.trim()) return
    send({ type: 'message', content: input })
    setInput('')
    clearTimeout(typingTimerRef.current)
    setIsTypingLocal(false)
    send({ type: 'typing', is_typing: false })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3">
          <Avatar user={other} size={40} showOnline={true} />
          <div>
            <p className="font-semibold text-text-primary text-sm">{other?.display_name || other?.username}</p>
            <p className="text-xs text-text-secondary">
              {other?.is_online ? <span style={{ color: 'var(--neon)' }}>● Online</span> : 'Offline'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-xl text-text-secondary hover:text-plasma hover:bg-white/5 transition-all">
            <Phone size={16} />
          </button>
          <button className="p-2 rounded-xl text-text-secondary hover:text-accent hover:bg-white/5 transition-all">
            <Video size={16} />
          </button>
          <button className="p-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all">
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {convMessages.map((msg, i) => (
          <MessageBubble key={msg.id} message={msg} isOwn={msg.sender?.id === user?.id}
            showAvatar={i === 0 || convMessages[i-1]?.sender?.id !== msg.sender?.id} />
        ))}

        {/* Typing indicator */}
        <AnimatePresence>
          {typingUsers.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
              className="flex items-center gap-2 px-2">
              <Avatar user={other} size={28} />
              <div className="px-4 py-3 rounded-2xl rounded-bl-sm flex items-center gap-1"
                style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}>
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-end gap-3 p-2 rounded-2xl" style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}>
          <button className="p-2 text-text-secondary hover:text-accent transition-colors flex-shrink-0">
            <Paperclip size={18} />
          </button>
          <textarea value={input} onChange={handleInputChange} onKeyDown={handleKeyDown}
            placeholder="Message..."
            className="flex-1 bg-transparent outline-none resize-none text-text-primary placeholder-text-secondary text-sm leading-relaxed max-h-32"
            rows={1} />
          <button className="p-2 text-text-secondary hover:text-gold transition-colors flex-shrink-0">
            <Smile size={18} />
          </button>
          <motion.button onClick={handleSend} disabled={!input.trim()}
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-40"
            style={{ background: input.trim() ? 'linear-gradient(135deg, var(--accent), var(--plasma))' : 'var(--border)' }}>
            <Send size={14} className="text-white" style={{ transform: 'rotate(45deg)', marginLeft: '-2px' }} />
          </motion.button>
        </div>
      </div>
    </div>
  )
}