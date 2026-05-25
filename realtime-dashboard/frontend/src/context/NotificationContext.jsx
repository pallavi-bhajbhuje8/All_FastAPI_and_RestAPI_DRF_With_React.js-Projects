import { createContext, useState, useCallback } from 'react';

export const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [toasts, setToasts]               = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount]     = useState(0);

  const addToast = useCallback((toast) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev.slice(-4), { ...toast, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const addNotification = useCallback((notif) => {
    setNotifications(prev => {
      const isDupe = prev.some(
        n =>
          n.title === notif.title &&
          n.message === notif.message &&
          Math.abs(
            new Date(n.created_at || 0) -
            new Date(notif.created_at || Date.now())
          ) < 2000
      );
      if (isDupe) return prev;
      return [
        { ...notif, id: notif.id || Date.now() },
        ...prev,
      ].slice(0, 100);
    });
    if (!notif.read_status) {
      setUnreadCount(c => c + 1);
    }
  }, []);

  const markRead = useCallback((id) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read_status: true } : n))
    );
    setUnreadCount(c => Math.max(0, c - 1));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read_status: true })));
    setUnreadCount(0);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        toasts,
        notifications,
        unreadCount,
        addToast,
        removeToast,
        addNotification,
        markRead,
        markAllRead,
        setNotifications,
        setUnreadCount,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}