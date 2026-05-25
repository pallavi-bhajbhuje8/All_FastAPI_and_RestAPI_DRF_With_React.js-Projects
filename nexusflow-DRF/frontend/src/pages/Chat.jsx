import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Plus } from 'lucide-react'
import ChatList from '../components/chat/ChatList'
import ChatWindow from '../components/chat/ChatWindow'
import { useChatStore } from '../store/chatStore'

export default function Chat() {
  const [selected, setSelected] = useState(null)
  const { setActiveConversation } = useChatStore()

  const handleSelect = (conv) => {
    setSelected(conv)
    setActiveConversation(conv)
  }

  return (
    <div className="h-[calc(100vh-48px)] flex rounded-2xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
      {/* Sidebar */}
      <div className="w-80 flex-shrink-0 glass-strong border-r" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-display font-semibold text-text-primary">Messages</h2>
          <button className="p-2 rounded-xl text-text-secondary hover:text-accent hover:bg-white/5 transition-all">
            <Plus size={16} />
          </button>
        </div>
        <ChatList onSelect={handleSelect} />
      </div>

      {/* Chat area */}
      <div className="flex-1 glass">
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div key={selected.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full">
              <ChatWindow conversation={selected} />
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 float-anim"
                style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}>
                <MessageCircle size={32} className="text-text-secondary" />
              </div>
              <h3 className="font-display text-xl font-semibold text-text-primary mb-2">Your Messages</h3>
              <p className="text-text-secondary text-sm">Select a conversation to start chatting</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}