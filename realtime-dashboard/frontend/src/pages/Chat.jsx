import { useState, useCallback } from 'react';
import { useWebSocket }       from '../hooks/useWebSocket';
import { useNotifications }   from '../hooks/useNotifications';
import Header                 from '../components/layout/Header';
import ChatWindow             from '../components/chat/ChatWindow';

export default function Chat() {
  const [wsConnected, setWsConnected] = useState(false);
  const { addNotification }           = useNotifications();

  useWebSocket({
    endpoint: '/ws/notifications',
    onMessage: useCallback((data) => {
      setWsConnected(true);
      if (data.type === 'chat_notification') {
        addNotification({
          ...data,
          created_at: data.timestamp || new Date().toISOString(),
        });
      }
    }, [addNotification]),
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header
        title="Team Chat"
        subtitle="Real-time messaging"
        wsStatus={wsConnected}
      />
      <div className="flex-1 overflow-hidden">
        <ChatWindow />
      </div>
    </div>
  );
}