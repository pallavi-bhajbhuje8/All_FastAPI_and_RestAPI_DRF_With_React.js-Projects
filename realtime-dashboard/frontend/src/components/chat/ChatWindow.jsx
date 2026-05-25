import { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Paperclip, Hash, Users, Smile }      from 'lucide-react';
import { useWebSocket }      from '../../hooks/useWebSocket';
import { useAuth }           from '../../hooks/useAuth';
import { useNotifications }  from '../../hooks/useNotifications';   // ← FIXED
import { usersAPI }          from '../../services/api';
import MessageBubble         from './MessageBubble';
import TypingIndicator       from './TypingIndicator';
import UserList              from './UserList';
import clsx                  from 'clsx';

const ROOMS = [
  { id: 'general', label: '# general' },
  { id: 'crypto',  label: '# crypto'  },
  { id: 'stocks',  label: '# stocks'  },
  { id: 'alerts',  label: '# alerts'  },
];

export default function ChatWindow() {
  const { user }        = useAuth();
  const { addToast }    = useNotifications();
  const [messages, setMessages]       = useState([]);
  const [input, setInput]             = useState('');
  const [room, setRoom]               = useState('general');
  const [typingUsers, setTypingUsers] = useState([]);
  const [users, setUsers]             = useState([]);
  const messagesEndRef  = useRef(null);
  const typingTimeout   = useRef(null);
  const isTypingRef     = useRef(false);

  const { send } = useWebSocket({
    endpoint: '/ws/chat',
    room,
    onMessage: useCallback((data) => {
      if (data.type === 'history') {
        setMessages(data.data || []);
      } else if (data.type === 'message') {
        setMessages(prev => [...prev, data.data]);
        if (data.data?.sender?.id !== user?.id) {
          addToast({
            title: data.data?.sender?.name || 'New message',
            message: data.data?.content,
            notif_type: 'chat',
          });
        }
      } else if (data.type === 'typing') {
        setTypingUsers(
          (data.typing_users || []).filter(n => n !== user?.name)
        );
      } else if (
        data.type === 'user_joined' ||
        data.type === 'user_left'
      ) {
        loadUsers();
      }
    }, [user, addToast]),
  });

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await usersAPI.list();
      setUsers(data);
    } catch {}
  }, []);

  useEffect(() => {
    loadUsers();
    setMessages([]);
  }, [room, loadUsers]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendTyping = useCallback((typing) => {
    if (typing !== isTypingRef.current) {
      isTypingRef.current = typing;
      send({ type: 'typing', is_typing: typing });
    }
  }, [send]);

  const handleInput = (e) => {
    setInput(e.target.value);
    sendTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => sendTyping(false), 1500);
  };

  const handleSend = useCallback(() => {
    const content = input.trim();
    if (!content) return;
    send({ type: 'message', content, room, msg_type: 'text' });
    setInput('');
    sendTyping(false);
  }, [input, room, send, sendTyping]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sidebar */}
      <div className="w-52 shrink-0 border-r border-white/[0.06] flex flex-col overflow-hidden">
        <div className="p-4 border-b border-white/[0.06]">
          <p className="text-xs text-slate-600 font-display font-semibold
                        uppercase tracking-widest mb-3">
            Channels
          </p>
          <div className="space-y-1">
            {ROOMS.map(r => (
              <button
                key={r.id}
                onClick={() => setRoom(r.id)}
                className={clsx(
                  'w-full text-left px-3 py-2 rounded-lg text-sm font-body transition-all',
                  room === r.id
                    ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.04]'
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <UserList users={users} onlineIds={[]} />
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4
                        border-b border-white/[0.06] shrink-0">
          <div className="flex items-center gap-2">
            <Hash className="w-5 h-5 text-slate-500" />
            <h2 className="font-display font-bold text-white">{room}</h2>
            <span className="text-xs text-slate-600 font-body ml-2">
              {messages.length} messages
            </span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-1">
          {messages.map((msg, i) => {
            const isOwn     = msg.sender?.id === user?.id;
            const showAvatar =
              i === 0 ||
              messages[i - 1]?.sender?.id !== msg.sender?.id;
            return (
              <div key={msg.id || i} className={showAvatar ? 'mt-4' : ''}>
                <MessageBubble
                  message={msg}
                  isOwn={isOwn}
                  showAvatar={showAvatar}
                />
              </div>
            );
          })}
          <TypingIndicator users={typingUsers} />
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/[0.06] shrink-0">
          <div className="flex items-center gap-3 glass rounded-2xl px-4 py-2.5
                          border border-white/10 focus-within:border-brand-500/40
                          transition-colors">
            <button className="text-slate-600 hover:text-slate-400 transition-colors">
              <Paperclip className="w-4 h-4" />
            </button>
            <input
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder={`Message #${room}`}
              className="flex-1 bg-transparent text-slate-100 placeholder-slate-600
                         text-sm font-body focus:outline-none"
            />
            <button className="text-slate-600 hover:text-slate-400 transition-colors">
              <Smile className="w-4 h-4" />
            </button>
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className={clsx(
                'p-1.5 rounded-lg transition-all duration-200',
                input.trim()
                  ? 'bg-brand-500 text-white hover:bg-brand-400 shadow-lg shadow-brand-500/30'
                  : 'text-slate-700 cursor-not-allowed'
              )}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}