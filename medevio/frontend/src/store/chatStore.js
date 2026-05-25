import { create } from 'zustand';
import api from '../api';

const useChatStore = create((set, get) => ({
  conversations: [],
  messages: {},
  activeConversation: null,
  typingUsers: {},
  isLoading: false,

  fetchConversations: async () => {
    try {
      const res = await api.get('/chat/conversations');
      set({ conversations: res.data });
    } catch (err) {
      console.error('Conversation fetch error:', err);
    }
  },

  fetchMessages: async (userId) => {
    set({ isLoading: true });
    try {
      const res = await api.get(`/chat/history/${userId}`);
      set(state => ({
        messages: { ...state.messages, [userId]: res.data },
        isLoading: false
      }));
    } catch (err) {
      set({ isLoading: false });
    }
  },

  setActiveConversation: (userId) => {
    set({ activeConversation: userId });
  },

  addMessage: (message) => {
    const key = message.sender_id === get().activeConversation
      ? message.sender_id
      : message.receiver_id;

    const conversationUserId = message.sender_id;

    set(state => {
      const existing = state.messages[conversationUserId] || [];
      const existingReceiver = state.messages[message.receiver_id] || [];

      const isDuplicate = (msgs) => msgs.some(m => m.id === message.id);
      
      return {
        messages: {
          ...state.messages,
          [message.sender_id]: isDuplicate(existing)
            ? existing
            : [...existing, message],
          [message.receiver_id]: isDuplicate(existingReceiver)
            ? existingReceiver
            : [...existingReceiver, message],
        }
      };
    });
  },

  setTyping: (userId, isTyping) => {
    set(state => ({
      typingUsers: { ...state.typingUsers, [userId]: isTyping }
    }));
    if (isTyping) {
      setTimeout(() => {
        set(state => {
          const updated = { ...state.typingUsers };
          delete updated[userId];
          return { typingUsers: updated };
        });
      }, 3000);
    }
  },

  updateConversationUnread: (userId, reset = false) => {
    set(state => ({
      conversations: state.conversations.map(c =>
        c.user.id === userId
          ? { ...c, unread_count: reset ? 0 : (c.unread_count || 0) + 1 }
          : c
      )
    }));
  },
}));

export default useChatStore;