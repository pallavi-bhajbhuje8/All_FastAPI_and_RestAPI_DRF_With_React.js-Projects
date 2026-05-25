import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSelector } from 'react-redux'

export default function ChatPage() {
  const { user } = useSelector((state) => state.auth)
  const [selectedChat, setSelectedChat] = useState(null)
  const [message, setMessage] = useState('')
  const [chats] = useState([
    { 
      id: 1, 
      name: 'Project Team', 
      type: 'group', 
      avatar: '👥', 
      lastMessage: 'Let\'s schedule a meeting', 
      time: '2m ago',
      unread: 3,
      online: true,
      color: 'from-blue-500 to-cyan-500'
    },
    { 
      id: 2, 
      name: 'John Doe', 
      type: 'direct', 
      avatar: 'JD', 
      lastMessage: 'Thanks for the update!', 
      time: '15m ago',
      unread: 0,
      online: true,
      color: 'from-purple-500 to-pink-500'
    },
    { 
      id: 3, 
      name: 'Design Team', 
      type: 'group', 
      avatar: '🎨', 
      lastMessage: 'New mockups ready', 
      time: '1h ago',
      unread: 5,
      online: false,
      color: 'from-green-500 to-emerald-500'
    },
    { 
      id: 4, 
      name: 'Jane Smith', 
      type: 'direct', 
      avatar: 'JS', 
      lastMessage: 'See you tomorrow', 
      time: '3h ago',
      unread: 0,
      online: false,
      color: 'from-orange-500 to-red-500'
    },
  ])

  const [messages, setMessages] = useState({
    1: [
      { id: 1, sender: 'John Doe', content: 'Hey everyone! Ready for the sprint planning?', time: '10:30 AM', isMine: false, avatar: 'JD' },
      { id: 2, sender: 'You', content: 'Yes! I have some ideas to share', time: '10:32 AM', isMine: true },
      { id: 3, sender: 'Jane Smith', content: 'Same here. Looking forward to it!', time: '10:33 AM', isMine: false, avatar: 'JS' },
      { id: 4, sender: 'John Doe', content: 'Great! Let\'s schedule it for 2 PM today', time: '10:35 AM', isMine: false, avatar: 'JD' },
      { id: 5, sender: 'You', content: 'Perfect timing 👍', time: '10:36 AM', isMine: true },
    ],
    2: [
      { id: 1, sender: 'John Doe', content: 'Hi! Can you review the latest PR?', time: '9:00 AM', isMine: false, avatar: 'JD' },
      { id: 2, sender: 'You', content: 'Sure! I\'ll check it right now', time: '9:02 AM', isMine: true },
      { id: 3, sender: 'You', content: 'Looks good! Just left some minor comments', time: '9:15 AM', isMine: true },
      { id: 4, sender: 'John Doe', content: 'Thanks for the quick review!', time: '9:20 AM', isMine: false, avatar: 'JD' },
    ],
  })

  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, selectedChat])

  const sendMessage = (e) => {
    e.preventDefault()
    if (!message.trim() || !selectedChat) return

    const newMessage = {
      id: Date.now(),
      sender: 'You',
      content: message,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      isMine: true
    }

    setMessages(prev => ({
      ...prev,
      [selectedChat.id]: [...(prev[selectedChat.id] || []), newMessage]
    }))

    setMessage('')

    // Simulate response after 2 seconds
    setTimeout(() => {
      const response = {
        id: Date.now() + 1,
        sender: selectedChat.name,
        content: 'Thanks for your message!',
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        isMine: false,
        avatar: selectedChat.avatar
      }
      setMessages(prev => ({
        ...prev,
        [selectedChat.id]: [...(prev[selectedChat.id] || []), response]
      }))
    }, 2000)
  }

  return (
    <div className="h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 flex">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-800 flex flex-col bg-gray-900/50 backdrop-blur-xl">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-2xl font-bold text-white mb-4">Messages</h1>
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {chats.map(chat => (
            <div
              key={chat.id}
              onClick={() => setSelectedChat(chat)}
              className={`p-4 border-b border-gray-800 cursor-pointer transition-all ${
                selectedChat?.id === chat.id ? 'bg-gray-800/80' : 'hover:bg-gray-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className={`w-12 h-12 bg-gradient-to-br ${chat.color} rounded-full flex items-center justify-center text-white font-bold`}>
                    {chat.type === 'group' ? chat.avatar : chat.avatar}
                  </div>
                  {chat.online && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-gray-900 rounded-full"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-white font-semibold truncate">{chat.name}</h3>
                    <span className="text-xs text-gray-500">{chat.time}</span>
                  </div>
                  <p className="text-sm text-gray-400 truncate">{chat.lastMessage}</p>
                </div>
                {chat.unread > 0 && (
                  <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {chat.unread}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="p-6 border-b border-gray-800 bg-gray-900/50 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 bg-gradient-to-br ${selectedChat.color} rounded-full flex items-center justify-center text-white font-bold`}>
                    {selectedChat.avatar}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">{selectedChat.name}</h2>
                    <p className="text-sm text-gray-400">
                      {selectedChat.online ? '🟢 Online' : '⚫ Offline'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </button>
                  <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                  <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <AnimatePresence>
                {(messages[selectedChat.id] || []).map((msg, idx) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex gap-3 max-w-md ${msg.isMine ? 'flex-row-reverse' : ''}`}>
                      {!msg.isMine && (
                        <div className={`w-8 h-8 bg-gradient-to-br ${selectedChat.color} rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                          {msg.avatar}
                        </div>
                      )}
                      <div>
                        {!msg.isMine && (
                          <p className="text-xs text-gray-400 mb-1">{msg.sender}</p>
                        )}
                        <div className={`rounded-2xl px-4 py-3 ${
                          msg.isMine 
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                            : 'bg-gray-800 text-white'
                        }`}>
                          <p>{msg.content}</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{msg.time}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={sendMessage} className="p-6 border-t border-gray-800 bg-gray-900/50 backdrop-blur-xl">
              <div className="flex gap-3">
                <button type="button" className="p-3 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </button>
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
                <button type="button" className="p-3 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 hover:text-white">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                <button type="submit" className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all">
                  Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-4xl mx-auto mb-4">
                💬
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Select a conversation</h2>
              <p className="text-gray-400">Choose a chat from the sidebar to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}