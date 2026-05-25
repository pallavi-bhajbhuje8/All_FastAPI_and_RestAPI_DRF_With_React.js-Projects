import React, { useEffect, useRef, useState } from 'react';
import { Send, Search, Wifi, WifiOff, MoreVertical } from 'lucide-react';
import useChatStore from '../store/chatStore';
import useAuthStore from '../store/authStore';
import { wsClient } from '../websocket/wsClient';
import { format, parseISO } from 'date-fns';
import clsx from 'clsx';

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <div className="flex gap-1">
        {[0,1,2].map(i => (
          <div key={i} className="typing-dot w-2 h-2 bg-brand-400 rounded-full" />
        ))}
      </div>
      <span className="text-xs text-muted">typing...</span>
    </div>
  );
}

function Chat() {
  const { conversations, messages, activeConversation, fetchConversations, fetchMessages, setActiveConversation, addMessage } = useChatStore();
  const { user } = useAuthStore();
  const { typingUsers } = useChatStore();
  const [input, setInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  const activeMessages = messages[activeConversation] || [];
  const activeUser = conversations.find(c => c.user.id === activeConversation)?.user;
  const isActiveTyping = typingUsers[activeConversation];

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation);
    }
  }, [activeConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages, isActiveTyping]);

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (activeConversation && !isTyping) {
      setIsTyping(true);
      wsClient.send('typing', { receiver_id: activeConversation, is_typing: true });
    }
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      setIsTyping(false);
      wsClient.send('typing', { receiver_id: activeConversation, is_typing: false });
    }, 2000);
  };

  const sendMessage = () => {
    const content = input.trim();
    if (!content || !activeConversation) return;

    const sent = wsClient.send('chat_message', {
      receiver_id: activeConversation,
      content,
    });

    if (sent) setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const filteredConversations = conversations.filter(c =>
    c.user.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const roleColors = {
    admin: 'text-yellow-400',
    provider: 'text-teal-400',
    user: 'text-brand-400',
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] card overflow-hidden animate-fade-in">
      {/* Sidebar */}
      <div className="w-72 border-r border-surface-border flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-surface-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="input-field pl-9 text-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredConversations.length === 0 ? (
            <div className="p-6 text-center text-muted text-sm">No conversations yet</div>
          ) : (
            filteredConversations.map(conv => (
              <div
                key={conv.user.id}
                onClick={() => setActiveConversation(conv.user.id)}
                className={clsx(
                  'flex items-center gap-3 p-4 cursor-pointer border-b border-surface-border/50 hover:bg-surface-elevated transition-all',
                  activeConversation === conv.user.id && 'bg-brand-500/5 border-l-2 border-l-brand-500'
                )}
              >
                <div className="relative flex-shrink-0">
                  <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-teal-500 rounded-full flex items-center justify-center text-sm font-bold text-white">
                    {conv.user.full_name.charAt(0)}
                  </div>
                  <div className={clsx(
                    'absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-surface-card',
                    conv.user.is_online ? 'bg-emerald-400' : 'bg-surface-border'
                  )} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white truncate">{conv.user.full_name}</p>
                    {conv.last_message && (
                      <span className="text-xs text-muted flex-shrink-0">
                        {format(parseISO(conv.last_message.created_at), 'HH:mm')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className={clsx('text-xs truncate', roleColors[conv.user.role])}>{conv.user.role}</p>
                    {conv.unread_count > 0 && (
                      <span className="bg-brand-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                  {conv.last_message && (
                    <p className="text-xs text-muted truncate mt-0.5">{conv.last_message.content}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      {activeConversation ? (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-surface-border flex items-center justify-between bg-surface-card">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-teal-500 rounded-full flex items-center justify-center text-sm font-bold text-white">
                  {activeUser?.full_name?.charAt(0)}
                </div>
                <div className={clsx('absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-surface-card', activeUser?.is_online ? 'bg-emerald-400' : 'bg-surface-border')} />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{activeUser?.full_name}</p>
                <div className="flex items-center gap-1.5">
                  {activeUser?.is_online
                    ? <><Wifi className="w-2.5 h-2.5 text-emerald-400" /><span className="text-xs text-emerald-400">Online</span></>
                    : <><WifiOff className="w-2.5 h-2.5 text-muted" /><span className="text-xs text-muted">Offline</span></>
                  }
                </div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {activeMessages.map((msg, i) => {
              const isOwn = msg.sender_id === user?.id;
              const showDate = i === 0 || format(parseISO(activeMessages[i-1].created_at), 'yyyy-MM-dd') !== format(parseISO(msg.created_at), 'yyyy-MM-dd');
              return (
                <React.Fragment key={msg.id || i}>
                  {showDate && (
                    <div className="text-center">
                      <span className="text-xs text-muted bg-surface-elevated px-3 py-1 rounded-full">
                        {format(parseISO(msg.created_at), 'MMMM d')}
                      </span>
                    </div>
                  )}
                  <div className={clsx('flex', isOwn ? 'justify-end' : 'justify-start')}>
                    {!isOwn && (
                      <div className="w-7 h-7 bg-brand-500/20 rounded-full flex items-center justify-center text-xs font-bold text-brand-400 flex-shrink-0 mr-2 mt-auto">
                        {msg.sender?.full_name?.charAt(0) || '?'}
                      </div>
                    )}
                    <div className={clsx(
                      'max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm',
                      isOwn
                        ? 'bg-brand-500 text-white rounded-br-sm'
                        : 'bg-surface-elevated text-white rounded-bl-sm border border-surface-border'
                    )}>
                      <p className="leading-relaxed">{msg.content}</p>
                      <p className={clsx('text-xs mt-1', isOwn ? 'text-blue-200' : 'text-muted')}>
                        {format(parseISO(msg.created_at), 'HH:mm')}
                      </p>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
            {isActiveTyping && (
              <div className="flex justify-start">
                <div className="bg-surface-elevated border border-surface-border rounded-2xl rounded-bl-sm">
                  <TypingIndicator />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-surface-border">
            <div className="flex items-end gap-3 bg-surface-elevated border border-surface-border rounded-2xl px-4 py-3 focus-within:border-brand-500 transition-all">
              <textarea
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="flex-1 bg-transparent text-white text-sm placeholder-muted resize-none focus:outline-none max-h-32 leading-relaxed"
                rows={1}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="w-8 h-8 bg-brand-500 hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all active:scale-95 flex-shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-muted mt-2 text-center">Press Enter to send, Shift+Enter for new line</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 bg-brand-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Send className="w-7 h-7 text-brand-400" />
            </div>
            <h3 className="font-display font-bold text-white text-lg mb-2">Select a conversation</h3>
            <p className="text-secondary text-sm">Choose from your conversations on the left</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Chat;