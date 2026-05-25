import { create } from 'zustand'
import api from '../services/api'

export const useChatStore = create((set, get) => ({
  conversations:     [],
  activeConversation: null,
  messages:          {},   // { [convId]: Message[] }
  typingUsers:       {},   // { [convId-userId]: { username, convId } }
  isLoading:         false,
  unreadTotal:       0,

  fetchConversations: async () => {
    set({ isLoading: true })
    try {
      const res = await api.get('/chat/conversations/')
      const conversations = res.data?.results || res.data || []
      set({ conversations, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  startDM: async (userId) => {
    try {
      const res  = await api.post('/chat/conversations/start_dm/', { user_id: userId })
      const conv = res.data
      set((s) => {
        const exists = s.conversations.find((c) => c.id === conv.id)
        return {
          conversations:      exists ? s.conversations : [conv, ...s.conversations],
          activeConversation: conv,
        }
      })
      return { success: true, conversation: conv }
    } catch (err) {
      return { success: false, error: err.message }
    }
  },

  setActiveConversation: (conv) => {
    set({ activeConversation: conv })
    if (conv) get().fetchMessages(conv.id)
  },

  fetchMessages: async (convId) => {
    try {
      const res  = await api.get(`/chat/conversations/${convId}/messages/`)
      const msgs = res.data?.results || res.data || []
      set((s) => ({
        messages: { ...s.messages, [convId]: msgs }
      }))
    } catch {}
  },

  addMessage: (convId, message) => {
    set((s) => {
      const existing = s.messages[convId] || []
      // Prevent duplicates
      if (existing.find((m) => m.id === message.id)) return s
      return {
        messages: {
          ...s.messages,
          [convId]: [...existing, message],
        },
        conversations: s.conversations.map((c) =>
          c.id === convId ? { ...c, last_message: message } : c
        ),
      }
    })
  },

  setTyping: (convId, userId, username, isTyping) => {
    const key = `${convId}-${userId}`
    set((s) => {
      const updated = { ...s.typingUsers }
      if (isTyping) {
        updated[key] = { userId, username, convId }
      } else {
        delete updated[key]
      }
      return { typingUsers: updated }
    })
  },

  getTypingForConv: (convId) => {
    const { typingUsers } = get()
    return Object.values(typingUsers).filter((t) => t.convId === convId)
  },

  updateMessage: (convId, messageId, updates) => {
    set((s) => ({
      messages: {
        ...s.messages,
        [convId]: (s.messages[convId] || []).map((m) =>
          m.id === messageId ? { ...m, ...updates } : m
        ),
      }
    }))
  },

  deleteMessage: async (convId, messageId) => {
    try {
      await api.delete(`/chat/messages/${messageId}/`)
      set((s) => ({
        messages: {
          ...s.messages,
          [convId]: (s.messages[convId] || []).filter((m) => m.id !== messageId),
        }
      }))
      return true
    } catch {
      return false
    }
  },
}))