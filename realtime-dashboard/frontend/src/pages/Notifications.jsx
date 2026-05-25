import { useEffect, useCallback, useState } from 'react';
import { useWebSocket }     from '../hooks/useWebSocket';
import { useNotifications } from '../hooks/useNotifications';
import { notifAPI }         from '../services/api';
import Header               from '../components/layout/Header';
import NotificationPanel    from '../components/notifications/NotificationPanel';

export default function Notifications() {
  const [wsConnected, setWsConnected] = useState(false);
  const {
    addNotification,
    setNotifications,
    setUnreadCount,
  } = useNotifications();

  useEffect(() => {
    notifAPI.list()
      .then(({ data }) => {
        setNotifications(data);
        setUnreadCount(data.filter(n => !n.read_status).length);
      })
      .catch(() => {});
  }, [setNotifications, setUnreadCount]);

  useWebSocket({
    endpoint: '/ws/notifications',
    onMessage: useCallback((data) => {
      setWsConnected(true);
      if (data.type === 'history') {
        setNotifications(data.data || []);
        setUnreadCount(
          (data.data || []).filter(n => !n.read_status).length
        );
      } else if (data.type !== 'pong') {
        addNotification({
          ...data,
          created_at: data.timestamp || new Date().toISOString(),
        });
      }
    }, [addNotification, setNotifications, setUnreadCount]),
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header
        title="Notifications"
        subtitle="Real-time alerts and system events"
        wsStatus={wsConnected}
      />
      <div className="flex-1 overflow-hidden">
        <NotificationPanel />
      </div>
    </div>
  );
}